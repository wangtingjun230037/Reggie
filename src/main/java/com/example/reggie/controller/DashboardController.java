package com.example.reggie.controller;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.example.reggie.common.R;
import com.example.reggie.entity.Dish;
import com.example.reggie.entity.Employee;
import com.example.reggie.entity.OrderDetail;
import com.example.reggie.entity.Orders;
import com.example.reggie.service.EmployeeService;
import com.example.reggie.service.OrderDetailService;
import com.example.reggie.service.OrdersService;
import com.example.reggie.service.UserService;

@RestController
@RequestMapping("/dashboard")
public class DashboardController {

    @Autowired
    private OrdersService ordersService;

    @Autowired
    private OrderDetailService orderDetailService;

    @Autowired
    private UserService userService;

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private com.example.reggie.service.DishService dishService;

    /**
     * 顶部 4 个 KPI 概览
     */
    @GetMapping("/overview")
    public R<Map<String, Object>> overview() {
        Map<String, Object> data = new HashMap<>();
        LocalDateTime startOfDay = LocalDateTime.of(LocalDate.now(), LocalTime.MIN);
        LocalDateTime endOfDay = LocalDateTime.of(LocalDate.now(), LocalTime.MAX);

        // 今日营业额：status=4 (已完成) 且今日的订单总额
        LambdaQueryWrapper<Orders> todayDone = new LambdaQueryWrapper<>();
        todayDone.ge(Orders::getOrderTime, startOfDay)
                 .le(Orders::getOrderTime, endOfDay)
                 .eq(Orders::getStatus, 4);
        BigDecimal todayRevenue = sumAmount(todayDone);
        data.put("todayRevenue", todayRevenue);

        // 今日有效订单数：status=4 (已完成) 且今日
        long todayValidOrders = ordersService.count(todayDone);
        data.put("todayValidOrders", todayValidOrders);

        // 平均用户总数：用户表总数 / 30（与图中『平均用户总数』含义对齐）
        long totalUsers = userService.count();
        long avgUsers = totalUsers == 0 ? 0 : Math.max(1, (totalUsers + 29) / 30);
        data.put("avgUsers", avgUsers);

        // 历史客单价：所有 status=4 订单的 SUM(amount) / COUNT(*)
        LambdaQueryWrapper<Orders> allDone = new LambdaQueryWrapper<>();
        allDone.eq(Orders::getStatus, 4);
        long doneCount = ordersService.count(allDone);
        BigDecimal allDoneSum = sumAmount(allDone);
        BigDecimal avgOrderPrice = doneCount == 0
                ? BigDecimal.ZERO
                : allDoneSum.divide(BigDecimal.valueOf(doneCount), 2, RoundingMode.HALF_UP);
        data.put("avgOrderPrice", avgOrderPrice);

        return R.success(data);
    }

    /**
     * 营业额趋势：近 N 天每天的 SUM(amount)，status=4
     */
    @GetMapping("/revenue-trend")
    public R<Map<String, Object>> revenueTrend(@RequestParam(defaultValue = "30") int days) {
        if (days <= 0 || days > 90) {
            days = 30;
        }
        LocalDate today = LocalDate.now();
        LocalDateTime from = LocalDateTime.of(today.minusDays(days - 1L), LocalTime.MIN);

        LambdaQueryWrapper<Orders> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(Orders::getOrderTime, from)
               .eq(Orders::getStatus, 4)
               .orderByAsc(Orders::getOrderTime);
        List<Orders> list = ordersService.list(wrapper);

        // 按天聚合
        Map<LocalDate, BigDecimal> dayMap = new LinkedHashMap<>();
        for (int i = 0; i < days; i++) {
            dayMap.put(today.minusDays(days - 1L - i), BigDecimal.ZERO);
        }
        for (Orders o : list) {
            if (o.getOrderTime() == null || o.getAmount() == null) continue;
            LocalDate d = o.getOrderTime().toLocalDate();
            dayMap.merge(d, o.getAmount(), BigDecimal::add);
        }

        List<String> dateLabels = new ArrayList<>();
        List<BigDecimal> values = new ArrayList<>();
        for (Map.Entry<LocalDate, BigDecimal> e : dayMap.entrySet()) {
            dateLabels.add(e.getKey().toString());
            values.add(e.getValue());
        }

        Map<String, Object> data = new HashMap<>();
        data.put("dates", dateLabels);
        data.put("values", values);
        return R.success(data);
    }

    /**
     * 订单状态分布
     */
    @GetMapping("/order-status")
    public R<List<Map<String, Object>>> orderStatus() {
        QueryWrapper<Orders> wrapper = new QueryWrapper<>();
        wrapper.select("status, count(*) as cnt").groupBy("status");
        List<Map<String, Object>> rows = ordersService.listMaps(wrapper);

        // 名称映射
        Map<Integer, String> nameMap = new HashMap<>();
        nameMap.put(1, "待付款");
        nameMap.put(2, "派送中");
        nameMap.put(3, "已派送");
        nameMap.put(4, "已完成");
        nameMap.put(5, "已取消");

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> row : rows) {
            Integer status = ((Number) row.get("status")).intValue();
            Long cnt = ((Number) row.get("cnt")).longValue();
            Map<String, Object> item = new HashMap<>();
            item.put("status", status);
            item.put("name", nameMap.getOrDefault(status, "其他"));
            item.put("count", cnt);
            result.add(item);
        }
        return R.success(result);
    }

    /**
     * 热销商品 Top 10
     */
    @GetMapping("/top-dishes")
    public R<List<Map<String, Object>>> topDishes() {
        QueryWrapper<OrderDetail> wrapper = new QueryWrapper<>();
        wrapper.select("name, sum(number) as total_num, sum(amount * number) as total_amount")
               .groupBy("name")
               .orderByDesc("total_num")
               .last("limit 10");
        List<Map<String, Object>> rows = orderDetailService.listMaps(wrapper);

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> row : rows) {
            Map<String, Object> item = new HashMap<>();
            item.put("name", row.get("name"));
            item.put("number", row.get("total_num"));
            item.put("amount", row.get("total_amount"));
            result.add(item);
        }
        return R.success(result);
    }

    /**
     * 最新操作员占比：近 7 天内菜品操作员 update_user 维度统计
     */
    @GetMapping("/operator-stats")
    public R<List<Map<String, Object>>> operatorStats() {
        LocalDateTime from = LocalDateTime.of(LocalDate.now().minusDays(6L), LocalTime.MIN);
        QueryWrapper<Dish> wrapper = new QueryWrapper<>();
        wrapper.select("update_user, count(*) as cnt")
               .isNotNull("update_user")
               .ge("update_time", from)
               .groupBy("update_user")
               .orderByDesc("cnt")
               .last("limit 8");
        List<Map<String, Object>> rows = dishService.listMaps(wrapper);

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> row : rows) {
            Object userIdObj = row.get("update_user");
            if (userIdObj == null) continue;
            Long uid = ((Number) userIdObj).longValue();
            Employee emp = employeeService.getById(uid);
            Map<String, Object> item = new HashMap<>();
            item.put("operatorId", uid);
            item.put("name", emp != null ? emp.getName() : ("员工" + uid));
            item.put("count", row.get("cnt"));
            result.add(item);
        }
        return R.success(result);
    }

    private BigDecimal sumAmount(LambdaQueryWrapper<Orders> wrapper) {
        List<Orders> list = ordersService.list(wrapper);
        BigDecimal sum = BigDecimal.ZERO;
        for (Orders o : list) {
            if (o.getAmount() != null) {
                sum = sum.add(o.getAmount());
            }
        }
        return sum;
    }
}
