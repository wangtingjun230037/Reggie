package com.example.reggie.config;

import com.alipay.api.AlipayClient;
import com.alipay.api.DefaultAlipayClient;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * 支付宝支付配置类
 * 读取 application.yml 中 alipay.* 配置，并初始化全局唯一的 AlipayClient
 *
 * 文档：https://ideservice.alipay.com/cms/site/0izbjp
 * ⛔ 安全红线：app-private-key 仅用于服务端签名，禁止外泄、禁止记日志、禁止上传公共代码仓库
 */
@Slf4j
@Data
@Configuration
@ConfigurationProperties(prefix = "alipay")
public class AlipayProperties {

    /** 应用 APPID */
    private String appId;

    /** 应用私钥（服务端签名用） */
    private String appPrivateKey;

    /** 支付宝公钥（验签用） */
    private String alipayPublicKey;

    /** 支付宝网关地址 */
    private String serverUrl;

    /** 编码字符集，如 UTF-8 */
    private String charset;

    /** 报文格式，固定 json */
    private String format;

    /** 签名算法类型，推荐 RSA2 */
    private String signType;

    /** 同步返回地址（return_url），仅展示用，结果不可信 */
    private String returnUrl;

    /** 手机网站支付同步返回地址（wap_return_url），与 PC 端分开配置便于前端区分跳转页面 */
    private String wapReturnUrl;

    /** 异步通知地址（notify_url），支付宝服务端 POST 支付结果到该地址 */
    private String notifyUrl;

    /**
     * 初始化 AlipayClient（全局唯一，线程安全）
     * 公钥模式加签，参考官方示例：
     * https://ideservice.alipay.com/cms/site/0izbjp
     */
    @Bean
    public AlipayClient alipayClient() {
        com.alipay.api.AlipayConfig alipayConfig = new com.alipay.api.AlipayConfig();
        alipayConfig.setServerUrl(serverUrl);
        alipayConfig.setAppId(appId);
        alipayConfig.setPrivateKey(appPrivateKey);
        alipayConfig.setFormat(format);
        alipayConfig.setCharset(charset);
        alipayConfig.setAlipayPublicKey(alipayPublicKey);
        alipayConfig.setSignType(signType);
        try {
            DefaultAlipayClient client = new DefaultAlipayClient(alipayConfig);
            log.info("AlipayClient 初始化成功，appId={}, serverUrl={}", appId, serverUrl);
            return client;
        } catch (Exception e) {
            // 注意：异常信息中可能包含敏感参数，日志只打印原因不打印完整堆栈中的密钥
            log.error("AlipayClient 初始化失败：{}", e.getMessage());
            throw new RuntimeException("AlipayClient 初始化失败", e);
        }
    }
}
