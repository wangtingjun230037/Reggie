package com.example.reggie.controller;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import javax.servlet.http.HttpServletRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.reggie.common.R;
import com.example.reggie.entity.OrderDetail;
import com.example.reggie.entity.Orders;
import com.example.reggie.entity.ShoppingCart;
import com.example.reggie.entity.User;
import com.example.reggie.entity.AddressBook;
import com.example.reggie.service.AddressBookService;
import com.example.reggie.service.OrderDetailService;
import com.example.reggie.service.OrdersService;
import com.example.reggie.service.ShoppingCartService;
import com.example.reggie.service.UserService;

@RestController
@RequestMapping("/order")
public class OrderController {

    @Autowired
    private OrdersService ordersService;

    @Autowired
    private OrderDetailService orderDetailService;

    @Autowired
    private ShoppingCartService shoppingCartService;

    @Autowired
    private UserService userService;

    @Autowired
    private AddressBookService addressBookService;

    /**
     * 后台分页查询订单
     * 支持：订单号模糊、订单状态、下单时间区间过滤
     * 返回时根据 userId 批量查询 user 表，回填 userName（兼容历史订单 user_name 为 NULL 的情况）
     */
    @GetMapping("/page")
    public R<Page<Orders>> page(int page, int pageSize, String number, Integer status,
                                String beginTime, String endTime) {
        Page<Orders> pageInfo = new Page<>(page, pageSize);
        LambdaQueryWrapper<Orders> wrapper = new LambdaQueryWrapper<>();

        if (number != null && !number.isEmpty()) {
            wrapper.like(Orders::getNumber, number);
        }
        if (status != null) {
            wrapper.eq(Orders::getStatus, status);
        }
        // 下单时间区间过滤（前端传 yyyy/MM/dd HH:mm:ss 格式字符串，MySQL 可直接比较）
        if (beginTime != null && !beginTime.isEmpty()) {
            wrapper.ge(Orders::getOrderTime, beginTime);
        }
        if (endTime != null && !endTime.isEmpty()) {
            wrapper.le(Orders::getOrderTime, endTime);
        }
        wrapper.orderByDesc(Orders::getOrderTime);

        ordersService.page(pageInfo, wrapper);

        // 回填 userName：对于 user_name 为空的订单，按 userId 批量查 user 表
        List<Orders> records = pageInfo.getRecords();
        if (records != null && !records.isEmpty()) {
            java.util.Set<Long> userIds = new java.util.HashSet<>();
            for (Orders o : records) {
                if ((o.getUserName() == null || o.getUserName().isEmpty()) && o.getUserId() != null) {
                    userIds.add(o.getUserId());
                }
            }
            java.util.Map<Long, User> userMap = new java.util.HashMap<>();
            if (!userIds.isEmpty()) {
                List<User> users = userService.listByIds(userIds);
                for (User u : users) {
                    userMap.put(u.getId(), u);
                }
            }
            for (Orders o : records) {
                if ((o.getUserName() == null || o.getUserName().isEmpty()) && o.getUserId() != null) {
                    User u = userMap.get(o.getUserId());
                    if (u != null) {
                        // 优先用 user.name，没有则用 phone
                        o.setUserName(u.getName() != null ? u.getName() : u.getPhone());
                    }
                }
            }
        }
        return R.success(pageInfo);
    }

    /**
     * 根据ID查询订单详情
     */
    @GetMapping("/detail/{id}")
    public R<List<OrderDetail>> getDetail(@PathVariable Long id) {
        LambdaQueryWrapper<OrderDetail> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OrderDetail::getOrderId, id);
        List<OrderDetail> list = orderDetailService.list(wrapper);
        return R.success(list);
    }

    /**
     * 修改订单状态（取消、派送、完成）
     */
    @PutMapping
    public R<String> update(@RequestBody Orders orders) {
        ordersService.updateById(orders);
        return R.success("修改成功");
    }

    /**
     * 用户下单
     */
    @PostMapping("/submit")
    public R<String> submit(@RequestBody Orders orders, HttpServletRequest request) {
        User user = (User) request.getSession().getAttribute("user");
        if (user == null) {
            return R.error("用户未登录");
        }

        // 设置订单基本信息
        orders.setUserId(user.getId());
        orders.setOrderTime(LocalDateTime.now());
        orders.setStatus(1); // 待付款（支付成功后由异步通知/查询接口改为待派送）
        // checkoutTime 先写入下单时间，避免数据库 NOT NULL 约束报错
        // 支付成功后由 AlipayController 异步通知/查询接口更新为实际支付时间
        orders.setCheckoutTime(LocalDateTime.now());

        // 生成订单号
        String orderNumber = String.valueOf(System.currentTimeMillis());
        orders.setNumber(orderNumber);

        // 根据 addressBookId 把收货信息复制到订单上
        if (orders.getAddressBookId() != null) {
            AddressBook addressBook = addressBookService.getById(orders.getAddressBookId());
            if (addressBook != null) {
                String fullAddress = joinNonBlank(
                        addressBook.getProvinceName(),
                        addressBook.getCityName(),
                        addressBook.getDistrictName(),
                        addressBook.getDetail());
                orders.setPhone(addressBook.getPhone());
                orders.setAddress(fullAddress);
                orders.setConsignee(addressBook.getConsignee());
            }
        }
        orders.setUserName(user.getName());

        // 计算订单总金额
        BigDecimal amount = BigDecimal.ZERO;
        LambdaQueryWrapper<ShoppingCart> cartWrapper = new LambdaQueryWrapper<>();
        cartWrapper.eq(ShoppingCart::getUserId, user.getId());
        List<ShoppingCart> cartList = shoppingCartService.list(cartWrapper);

        if (cartList.isEmpty()) {
            return R.error("购物车为空，无法下单");
        }

        for (ShoppingCart cart : cartList) {
            amount = amount.add(cart.getAmount().multiply(new BigDecimal(cart.getNumber())));
        }
        orders.setAmount(amount);

        // 保存订单
        ordersService.save(orders);

        // 保存订单明细
        Long orderId = orders.getId();
        for (ShoppingCart cart : cartList) {
            OrderDetail orderDetail = new OrderDetail();
            orderDetail.setOrderId(orderId);
            orderDetail.setName(cart.getName());
            // 填充名称拼音索引，支持拼音/首字母搜索
            if (cart.getName() != null && !cart.getName().isEmpty()) {
                orderDetail.setNamePy(com.example.reggie.common.PinyinUtil.getSearchKey(cart.getName()));
            }
            orderDetail.setImage(cart.getImage());
            orderDetail.setDishId(cart.getDishId());
            orderDetail.setSetmealId(cart.getSetmealId());
            orderDetail.setDishFlavor(cart.getDishFlavor());
            orderDetail.setNumber(cart.getNumber());
            orderDetail.setAmount(cart.getAmount());
            orderDetailService.save(orderDetail);
        }

        // 清空购物车
        shoppingCartService.remove(cartWrapper);

        // 返回订单号，前端拿到后用于发起支付宝支付
        return R.success(orderNumber);
    }

    /**
     * 查询当前用户所有订单
     */
    @GetMapping("/list")
    public R<List<Orders>> list(HttpServletRequest request) {
        User user = (User) request.getSession().getAttribute("user");
        if (user == null) {
            return R.error("用户未登录");
        }

        LambdaQueryWrapper<Orders> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Orders::getUserId, user.getId());
        wrapper.orderByDesc(Orders::getOrderTime);

        List<Orders> list = ordersService.list(wrapper);
        return R.success(list);
    }

    /**
     * 用户分页查询订单
     */
    @GetMapping("/userPage")
    public R<Page<Orders>> userPage(int page, int pageSize, Integer status, String keyword, HttpServletRequest request) {
        User user = (User) request.getSession().getAttribute("user");
        if (user == null) {
            return R.error("用户未登录");
        }

        Page<Orders> pageInfo = new Page<>(page, pageSize);
        LambdaQueryWrapper<Orders> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Orders::getUserId, user.getId());
        if (status != null) {
            wrapper.eq(Orders::getStatus, status);
        }

        // 关键词搜索：按菜品名/菜品名拼音索引/订单号模糊匹配
        java.util.Set<Long> matchOrderIds = new java.util.HashSet<>();
        if (keyword != null && !keyword.trim().isEmpty()) {
            String kw = keyword.trim();
            // 菜品名(中文)模糊匹配 或 拼音索引(name_py)模糊匹配，二者取并集
            String kwLower = kw.toLowerCase();
            LambdaQueryWrapper<OrderDetail> detailWrapper = new LambdaQueryWrapper<>();
            detailWrapper.and(w -> w.like(OrderDetail::getName, kw)
                    .or().like(OrderDetail::getNamePy, kwLower));
            List<OrderDetail> matchedDetails = orderDetailService.list(detailWrapper);
            for (OrderDetail d : matchedDetails) {
                if (d.getOrderId() != null) {
                    matchOrderIds.add(d.getOrderId());
                }
            }
            // 与订单号模糊匹配的订单 ID 合并
            LambdaQueryWrapper<Orders> numberMatch = new LambdaQueryWrapper<>();
            numberMatch.like(Orders::getNumber, kw)
                       .eq(Orders::getUserId, user.getId());
            List<Orders> numberHits = ordersService.list(numberMatch);
            for (Orders o : numberHits) {
                if (o.getId() != null) {
                    matchOrderIds.add(o.getId());
                }
            }
            if (matchOrderIds.isEmpty()) {
                // 没匹配到任何订单，直接返回空页
                return R.success(pageInfo);
            }
            wrapper.in(Orders::getId, matchOrderIds);
        }

        wrapper.orderByDesc(Orders::getOrderTime);
        ordersService.page(pageInfo, wrapper);

        // 为每个订单查询订单明细
        List<Orders> records = pageInfo.getRecords();
        for (Orders order : records) {
            LambdaQueryWrapper<OrderDetail> detailWrapper = new LambdaQueryWrapper<>();
            detailWrapper.eq(OrderDetail::getOrderId, order.getId());
            List<OrderDetail> orderDetails = orderDetailService.list(detailWrapper);
            order.setOrderDetails(orderDetails);
        }

        return R.success(pageInfo);
    }

    /**
     * 再来一单
     */
    @PostMapping("/again")
    public R<String> again(@RequestBody Orders orders, HttpServletRequest request) {
        User user = (User) request.getSession().getAttribute("user");
        if (user == null) {
            return R.error("用户未登录");
        }

        // 查询原订单的明细
        LambdaQueryWrapper<OrderDetail> detailWrapper = new LambdaQueryWrapper<>();
        detailWrapper.eq(OrderDetail::getOrderId, orders.getId());
        List<OrderDetail> detailList = orderDetailService.list(detailWrapper);

        // 将订单明细添加到购物车
        for (OrderDetail detail : detailList) {
            ShoppingCart cart = new ShoppingCart();
            cart.setUserId(user.getId());
            cart.setName(detail.getName());
            cart.setImage(detail.getImage());
            cart.setDishId(detail.getDishId());
            cart.setSetmealId(detail.getSetmealId());
            cart.setDishFlavor(detail.getDishFlavor());
            cart.setNumber(detail.getNumber());
            cart.setAmount(detail.getAmount());
            cart.setCreateTime(LocalDateTime.now());
            shoppingCartService.save(cart);
        }

        return R.success("成功");
    }

    private static String joinNonBlank(String... parts) {
        StringBuilder sb = new StringBuilder();
        for (String p : parts) {
            if (p != null && !p.isEmpty()) {
                if (sb.length() > 0) {
                    sb.append(' ');
                }
                sb.append(p);
            }
        }
        return sb.toString();
    }
}
