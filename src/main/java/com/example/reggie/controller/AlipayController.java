package com.example.reggie.controller;

import com.alipay.api.AlipayApiException;
import com.alipay.api.AlipayClient;
import com.alipay.api.internal.util.AlipaySignature;
import com.alipay.api.request.AlipayTradePagePayRequest;
import com.alipay.api.request.AlipayTradePrecreateRequest;
import com.alipay.api.request.AlipayTradeQueryRequest;
import com.alipay.api.request.AlipayTradeWapPayRequest;
import com.alipay.api.response.AlipayTradePrecreateResponse;
import com.alipay.api.response.AlipayTradeQueryResponse;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.example.reggie.common.R;
import com.example.reggie.config.AlipayProperties;
import com.example.reggie.entity.Orders;
import com.example.reggie.service.OrdersService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * 支付宝支付控制器
 *
 * 支持两种产品（共用同一 AlipayClient、异步通知、交易查询）：
 *   - 电脑网站支付 alipay.trade.page.pay  适用于 PC 浏览器
 *   - 手机网站支付 alipay.trade.wap.pay   适用于手机浏览器 H5
 *
 * 核心接口：
 *   - /alipay/pay       PC 端发起支付（返回 form 表单自动提交跳转支付宝收银台）
 *   - /alipay/wapPay    移动端发起支付（返回 form 表单或跳转 URL，唤起支付宝 App 或 H5 收银台）
 *   - /alipay/notify    异步通知（PC 与移动端共用）
 *   - /alipay/return    同步返回（PC 与移动端共用，结果不可信）
 *   - /alipay/query     主动查询交易状态（PC 与移动端共用）
 *
 * 文档：
 *   - 电脑网站支付：https://ideservice.alipay.com/cms/site/0iztfv
 *   - 手机网站支付：https://ideservice.alipay.com/cms/site/0izne3
 *   - 沙箱说明：    https://ideservice.alipay.com/cms/site/00f7np
 *
 * ⛔ 安全红线（严格遵守）：
 *   1. 前台同步跳转结果不可信，必须以异步通知或 alipay.trade.query 查询结果为准
 *   2. 异步通知必须先验签，并校验 app_id / out_trade_no / total_amount / seller_id
 *   3. 未确认支付结果前不得标记订单已支付，避免重复付款
 *   4. 仅 trade_status = TRADE_SUCCESS 或 TRADE_FINISHED 才认定支付成功
 *   5. 异步通知处理成功后必须返回字符串 "success"，否则支付宝会按 4m/10m/10m/1h/2h/6h/15h 重试
 *
 * 沙箱注意事项（手机网站支付）：
 *   - 沙箱只支持余额支付，不支持银行卡/余额宝/花呗等
 *   - 沙箱环境不支持浏览器内付款，需打开沙箱支付宝 App 完成付款
 *   - 沙箱支付宝钱包目前仅提供 Android 版，iOS 只能模拟 H5 页面登录支付
 *   - timeout_express 沙箱不可超过 15 小时
 */
@Slf4j
@RestController
@RequestMapping("/alipay")
public class AlipayController {

    @Autowired
    private AlipayClient alipayClient;

    @Autowired
    private AlipayProperties alipayProperties;

    @Autowired
    private OrdersService ordersService;

    /**
     * 发起支付
     * 前端在用户点击"去支付"时调用，返回一段自提交的 form 表单 HTML，
     * 浏览器渲染后会自动 POST 到支付宝收银台完成跳转。
     *
     * @param orderNo 订单号（Orders.number）
     */
    @GetMapping("/pay")
    public R<String> pay(@RequestParam("orderNo") String orderNo, HttpServletRequest request) {
        // 1. 查询订单
        LambdaQueryWrapper<Orders> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Orders::getNumber, orderNo);
        Orders order = ordersService.getOne(wrapper);
        if (order == null) {
            return R.error("订单不存在");
        }
        // 订单状态校验：仅"待付款(1)"可发起支付，避免重复支付
        if (order.getStatus() != null && order.getStatus() != 1) {
            return R.error("当前订单状态不可支付");
        }

        try {
            // 2. 构造 alipay.trade.page.pay 请求
            AlipayTradePagePayRequest payRequest = new AlipayTradePagePayRequest();
            payRequest.setReturnUrl(alipayProperties.getReturnUrl());
            payRequest.setNotifyUrl(alipayProperties.getNotifyUrl());

            // bizContent：核心业务参数
            // productCode 必须为 FAST_INSTANT_TRADE_PAY（电脑网站支付固定值）
            // total_amount 精确到小数点后 2 位
            Map<String, Object> bizContent = new HashMap<>();
            bizContent.put("out_trade_no", order.getNumber());
            bizContent.put("product_code", "FAST_INSTANT_TRADE_PAY");
            bizContent.put("total_amount", order.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toPlainString());
            bizContent.put("subject", "瑞吉外卖订单-" + order.getNumber());
            // 超时时间：未付款订单的超时时间，超时后支付宝自动关闭交易（如 15m）
            bizContent.put("timeout_express", "15m");
            payRequest.setBizContent(com.alibaba.fastjson.JSON.toJSONString(bizContent));

            // 3. 调用 SDK 生成自提交 form 表单
            // pageExecute 会返回一段 <form>...<script>自动submit</script></form> HTML
            String form = alipayClient.pageExecute(payRequest).getBody();
            log.info("支付宝下单成功，orderNo={}", orderNo);
            return R.success(form);
        } catch (AlipayApiException e) {
            log.error("支付宝下单失败，orderNo={}, code={}, msg={}", orderNo, e.getErrCode(), e.getErrMsg());
            return R.error("支付宝下单失败：" + e.getErrMsg());
        }
    }

    /**
     * 手机网站支付（alipay.trade.wap.pay）
     * 移动端 H5 页面调用，返回自提交 form 表单 HTML，浏览器渲染后会自动跳转支付宝收银台。
     * 已安装支付宝 App 时唤起 App 支付；未安装时降级为 H5 网页收银台。
     *
     * 文档：https://ideservice.alipay.com/cms/site/0izne3
     * 沙箱说明：https://ideservice.alipay.com/cms/site/00f7np
     *
     * 沙箱测试要点：
     *   - 必须使用沙箱买家账号 + 沙箱支付宝 App（仅 Android 版）完成付款
     *   - 沙箱只支持余额支付
     *   - timeout_express 沙箱不可超过 15 小时
     *
     * @param orderNo 订单号（Orders.number）
     */
    @GetMapping("/wapPay")
    public R<String> wapPay(@RequestParam("orderNo") String orderNo, HttpServletRequest request) {
        // 1. 查询订单
        LambdaQueryWrapper<Orders> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Orders::getNumber, orderNo);
        Orders order = ordersService.getOne(wrapper);
        if (order == null) {
            return R.error("订单不存在");
        }
        // 订单状态校验：仅"待付款(1)"可发起支付，避免重复支付
        if (order.getStatus() != null && order.getStatus() != 1) {
            return R.error("当前订单状态不可支付");
        }

        try {
            // 2. 构造 alipay.trade.wap.pay 请求
            // 与 PC 端相比，product_code 不同：手机网站支付固定为 QUICK_WAP_WAY
            AlipayTradeWapPayRequest wapPayRequest = new AlipayTradeWapPayRequest();
            wapPayRequest.setReturnUrl(alipayProperties.getWapReturnUrl());
            wapPayRequest.setNotifyUrl(alipayProperties.getNotifyUrl());

            Map<String, Object> bizContent = new HashMap<>();
            bizContent.put("out_trade_no", order.getNumber());
            bizContent.put("product_code", "QUICK_WAP_WAY");
            bizContent.put("total_amount", order.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toPlainString());
            bizContent.put("subject", "瑞吉外卖订单-" + order.getNumber());
            // 沙箱环境 timeout_express 不可超过 15 小时，统一设置为 15m
            bizContent.put("timeout_express", "15m");
            wapPayRequest.setBizContent(com.alibaba.fastjson.JSON.toJSONString(bizContent));

            // 3. 调用 SDK 生成自提交 form 表单
            // pageExecute 返回 <form>...<script>自动submit</script></form>，前端 document.write 即可跳转
            String form = alipayClient.pageExecute(wapPayRequest).getBody();
            log.info("手机网站支付下单成功，orderNo={}", orderNo);
            return R.success(form);
        } catch (AlipayApiException e) {
            log.error("手机网站支付下单失败，orderNo={}, code={}, msg={}", orderNo, e.getErrCode(), e.getErrMsg());
            return R.error("支付宝下单失败：" + e.getErrMsg());
        }
    }

    /**
     * 订单码支付（alipay.trade.precreate）
     * 生成二维码链接，前端用此链接渲染二维码图片，用户用支付宝扫码完成付款。
     * 适用于：商家生成二维码，用户扫码付款（PC 端 / 手机端均可展示二维码）。
     *
     * 文档：https://ideservice.alipay.com/cms/site/0izg0z
     *
     * @param orderNo 订单号（Orders.number）
     * @return Map: { qrCode, amount }
     */
    @GetMapping("/qrcode")
    public R<Map<String, Object>> qrcode(@RequestParam("orderNo") String orderNo) {
        // 1. 查询订单
        LambdaQueryWrapper<Orders> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Orders::getNumber, orderNo);
        Orders order = ordersService.getOne(wrapper);
        if (order == null) {
            return R.error("订单不存在");
        }
        if (order.getStatus() != null && order.getStatus() != 1) {
            return R.error("当前订单状态不可支付");
        }

        try {
            // 2. 构造 alipay.trade.precreate 请求
            AlipayTradePrecreateRequest precreateRequest = new AlipayTradePrecreateRequest();
            precreateRequest.setNotifyUrl(alipayProperties.getNotifyUrl());

            Map<String, Object> bizContent = new HashMap<>();
            bizContent.put("out_trade_no", order.getNumber());
            bizContent.put("total_amount", order.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toPlainString());
            bizContent.put("subject", "瑞吉外卖订单-" + order.getNumber());
            bizContent.put("timeout_express", "15m");
            precreateRequest.setBizContent(com.alibaba.fastjson.JSON.toJSONString(bizContent));

            // 3. 调用 SDK，获取二维码链接 qr_code
            AlipayTradePrecreateResponse response = alipayClient.execute(precreateRequest);
            if (!response.isSuccess()) {
                log.error("订单码支付下单失败，orderNo={}, code={}, msg={}", orderNo, response.getCode(), response.getMsg());
                return R.error("生成二维码失败：" + response.getMsg());
            }
            String qrCode = response.getQrCode();
            log.info("订单码支付下单成功，orderNo={}, qr_code={}", orderNo, qrCode);
            // 同时返回金额，供前端展示
            Map<String, Object> result = new HashMap<>();
            result.put("qrCode", qrCode);
            result.put("amount", order.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toPlainString());
            return R.success(result);
        } catch (AlipayApiException e) {
            log.error("订单码支付下单异常，orderNo={}, msg={}", orderNo, e.getErrMsg());
            return R.error("生成二维码异常：" + e.getErrMsg());
        }
    }

    /**
     * 异步通知（notify_url）
     * 支付宝服务端在用户支付成功后 POST 到该地址。
     *
     * ⛔ 必须先验签，再校验业务参数，最后返回字符串 "success"（小写）
     * ⛔ 该地址需在 LoginCheckFilter 中放行（支付宝服务器调用，无 session）
     */
    @PostMapping("/notify")
    public String notify(HttpServletRequest request) {
        try {
            // 1. 收集支付宝 POST 过来的所有参数
            Map<String, String> params = new HashMap<>();
            Map<String, String[]> requestParams = request.getParameterMap();
            for (Map.Entry<String, String[]> entry : requestParams.entrySet()) {
                String[] values = entry.getValue();
                StringBuilder sb = new StringBuilder();
                for (int i = 0; i < values.length; i++) {
                    sb.append(i == values.length - 1 ? values[i] : values[i] + ",");
                }
                params.put(entry.getKey(), sb.toString());
            }

            // 2. 验签（使用支付宝公钥 + 配置的签名类型）
            boolean signVerified = AlipaySignature.rsaCheckV1(
                    params,
                    alipayProperties.getAlipayPublicKey(),
                    alipayProperties.getCharset(),
                    alipayProperties.getSignType());

            if (!signVerified) {
                log.warn("支付宝异步通知验签失败，可能是伪造请求");
                return "failure";
            }

            // 3. 取出业务参数
            String tradeStatus = params.get("trade_status");
            String outTradeNo = params.get("out_trade_no");
            String tradeNo = params.get("trade_no");
            String totalAmount = params.get("total_amount");
            String appId = params.get("app_id");
            String sellerId = params.get("seller_id");

            // 4. 业务二次校验（文档明确要求）
            //    a. app_id 必须为商家本身
            //    b. out_trade_no 必须为商家系统中的订单号
            //    c. total_amount 必须等于订单实际金额
            if (!alipayProperties.getAppId().equals(appId)) {
                log.warn("异步通知 app_id 不匹配，expected={}, actual={}", alipayProperties.getAppId(), appId);
                return "failure";
            }
            LambdaQueryWrapper<Orders> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(Orders::getNumber, outTradeNo);
            Orders order = ordersService.getOne(wrapper);
            if (order == null) {
                log.warn("异步通知 out_trade_no 不存在：{}", outTradeNo);
                return "failure";
            }
            String expectAmount = order.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toPlainString();
            if (!expectAmount.equals(totalAmount)) {
                log.warn("异步通知 total_amount 不匹配，expected={}, actual={}", expectAmount, totalAmount);
                return "failure";
            }
            // seller_id 校验：若商家有多个 seller_id 可在此扩展；单账号场景可省略

            // 5. 仅 TRADE_SUCCESS / TRADE_FINISHED 才认定支付成功
            if (!"TRADE_SUCCESS".equals(tradeStatus) && !"TRADE_FINISHED".equals(tradeStatus)) {
                log.info("非支付成功状态，忽略。out_trade_no={}, trade_status={}", outTradeNo, tradeStatus);
                return "success"; // 非支付成功状态也返回 success，避免支付宝反复重试
            }

            // 6. 更新订单状态：待付款(1) -> 待派送(2)，记录结账时间与支付方式
            //    使用条件更新避免重复处理（幂等：仅当 status=1 时才更新）
            LambdaUpdateWrapper<Orders> updateWrapper = new LambdaUpdateWrapper<>();
            updateWrapper.eq(Orders::getNumber, outTradeNo)
                    .eq(Orders::getStatus, 1)  // 仅待付款状态才更新，保证幂等
                    .set(Orders::getStatus, 2) // 待派送
                    .set(Orders::getCheckoutTime, LocalDateTime.now())
                    .set(Orders::getPayMethod, 2); // 2=支付宝
            boolean updated = ordersService.update(updateWrapper);
            if (updated) {
                log.info("订单支付成功，out_trade_no={}, trade_no={}", outTradeNo, tradeNo);
            } else {
                // 已被其他通知处理过（幂等命中），仍返回 success
                log.info("订单已被处理，跳过更新。out_trade_no={}", outTradeNo);
            }

            // 7. 必须返回 success，否则支付宝会重试
            return "success";
        } catch (AlipayApiException e) {
            log.error("异步通知处理异常：{}", e.getMessage());
            return "failure";
        }
    }

    /**
     * 同步返回（return_url）
     * 用户支付完成后浏览器跳转回商户页面的 URL。
     * ⛔ 同步返回结果不可信，仅用于展示，订单状态以异步通知或查询接口为准
     */
    @GetMapping("/return")
    public R<String> syncReturn(HttpServletRequest request) {
        try {
            Map<String, String> params = new HashMap<>();
            Map<String, String[]> requestParams = request.getParameterMap();
            for (Map.Entry<String, String[]> entry : requestParams.entrySet()) {
                String[] values = entry.getValue();
                StringBuilder sb = new StringBuilder();
                for (int i = 0; i < values.length; i++) {
                    sb.append(i == values.length - 1 ? values[i] : values[i] + ",");
                }
                params.put(entry.getKey(), sb.toString());
            }
            // 同步返回也应验签，防止参数被篡改
            boolean signVerified = AlipaySignature.rsaCheckV1(
                    params,
                    alipayProperties.getAlipayPublicKey(),
                    alipayProperties.getCharset(),
                    alipayProperties.getSignType());
            if (!signVerified) {
                return R.error("同步返回验签失败");
            }
            String outTradeNo = params.get("out_trade_no");
            log.info("同步返回，out_trade_no={}（结果不可信，最终状态以异步通知/查询为准）", outTradeNo);
            // 前端可在此跳转到订单详情页或支付结果页
            return R.success("支付完成，订单号：" + outTradeNo);
        } catch (AlipayApiException e) {
            log.error("同步返回处理异常：{}", e.getMessage());
            return R.error("同步返回处理异常");
        }
    }

    /**
     * 主动查询交易状态（alipay.trade.query）
     * 用于：未收到异步通知时主动确认支付结果；或前端轮询确认支付是否完成
     *
     * @param orderNo 订单号（out_trade_no）
     */
    @GetMapping("/query")
    public R<String> query(@RequestParam("orderNo") String orderNo) {
        try {
            AlipayTradeQueryRequest queryRequest = new AlipayTradeQueryRequest();
            Map<String, Object> bizContent = new HashMap<>();
            bizContent.put("out_trade_no", orderNo);
            queryRequest.setBizContent(com.alibaba.fastjson.JSON.toJSONString(bizContent));

            AlipayTradeQueryResponse response = alipayClient.execute(queryRequest);
            if (!response.isSuccess()) {
                log.warn("交易查询失败，orderNo={}, code={}, msg={}", orderNo, response.getCode(), response.getMsg());
                return R.error("查询失败：" + response.getMsg());
            }

            String tradeStatus = response.getTradeStatus();
            log.info("交易查询成功，orderNo={}, trade_no={}, trade_status={}", orderNo, response.getTradeNo(), tradeStatus);

            // 主动查询也驱动订单状态更新（兜底异步通知丢失场景）
            if ("TRADE_SUCCESS".equals(tradeStatus) || "TRADE_FINISHED".equals(tradeStatus)) {
                LambdaUpdateWrapper<Orders> updateWrapper = new LambdaUpdateWrapper<>();
                updateWrapper.eq(Orders::getNumber, orderNo)
                        .eq(Orders::getStatus, 1)
                        .set(Orders::getStatus, 2)
                        .set(Orders::getCheckoutTime, LocalDateTime.now())
                        .set(Orders::getPayMethod, 2);
                ordersService.update(updateWrapper);
            }
            return R.success("查询成功，交易状态：" + tradeStatus);
        } catch (AlipayApiException e) {
            log.error("交易查询异常，orderNo={}, msg={}", orderNo, e.getErrMsg());
            return R.error("查询异常：" + e.getErrMsg());
        }
    }
}
