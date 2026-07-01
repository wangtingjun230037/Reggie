package com.example.reggie.common;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.example.reggie.entity.Dish;
import com.example.reggie.entity.Employee;
import com.example.reggie.entity.OrderDetail;
import com.example.reggie.entity.Setmeal;

import lombok.extern.slf4j.Slf4j;

/**
 * 启动时回填 employee / dish / setmeal / order_detail 表的 name_py 拼音索引。
 * 只处理 name_py 为空但 name 非空的记录，幂等可重复执行。
 */
@Slf4j
@Component
@Order(1)
public class PinyinBackfillRunner implements CommandLineRunner {

    @Autowired
    private com.example.reggie.service.EmployeeService employeeService;
    @Autowired
    private com.example.reggie.service.DishService dishService;
    @Autowired
    private com.example.reggie.service.SetmealService setmealService;
    @Autowired
    private com.example.reggie.service.OrderDetailService orderDetailService;

    @Override
    public void run(String... args) {
        backfillEmployees();
        backfillDishes();
        backfillSetmeals();
        backfillOrderDetails();
    }

    private void backfillEmployees() {
        QueryWrapper<Employee> w = new QueryWrapper<>();
        w.isNotNull("name").ne("name", "").and(qw -> qw.isNull("name_py").or().eq("name_py", ""));
        List<Employee> list = employeeService.list(w);
        if (list.isEmpty()) return;
        for (Employee e : list) {
            e.setNamePy(PinyinUtil.getSearchKey(e.getName()));
        }
        boolean ok = employeeService.updateBatchById(list);
        log.info("【拼音回填】employee: 共 {} 条，{} 成功", list.size(), ok ? "已" : "部分失败");
    }

    private void backfillDishes() {
        QueryWrapper<Dish> w = new QueryWrapper<>();
        w.isNotNull("name").ne("name", "").and(qw -> qw.isNull("name_py").or().eq("name_py", ""));
        List<Dish> list = dishService.list(w);
        if (list.isEmpty()) return;
        for (Dish d : list) {
            d.setNamePy(PinyinUtil.getSearchKey(d.getName()));
        }
        boolean ok = dishService.updateBatchById(list);
        log.info("【拼音回填】dish: 共 {} 条，{} 成功", list.size(), ok ? "已" : "部分失败");
    }

    private void backfillSetmeals() {
        QueryWrapper<Setmeal> w = new QueryWrapper<>();
        w.isNotNull("name").ne("name", "").and(qw -> qw.isNull("name_py").or().eq("name_py", ""));
        List<Setmeal> list = setmealService.list(w);
        if (list.isEmpty()) return;
        for (Setmeal s : list) {
            s.setNamePy(PinyinUtil.getSearchKey(s.getName()));
        }
        boolean ok = setmealService.updateBatchById(list);
        log.info("【拼音回填】setmeal: 共 {} 条，{} 成功", list.size(), ok ? "已" : "部分失败");
    }

    private void backfillOrderDetails() {
        QueryWrapper<OrderDetail> w = new QueryWrapper<>();
        w.isNotNull("name").ne("name", "").and(qw -> qw.isNull("name_py").or().eq("name_py", ""));
        List<OrderDetail> list = orderDetailService.list(w);
        if (list.isEmpty()) return;
        // 分批处理，避免单次 updateBatchById 数据量过大
        int batchSize = 500;
        int total = list.size();
        int success = 0;
        for (int i = 0; i < total; i += batchSize) {
            int end = Math.min(i + batchSize, total);
            List<OrderDetail> batch = list.subList(i, end);
            for (OrderDetail d : batch) {
                d.setNamePy(PinyinUtil.getSearchKey(d.getName()));
            }
            boolean ok = orderDetailService.updateBatchById(batch);
            if (ok) success += batch.size();
        }
        log.info("【拼音回填】order_detail: 共 {} 条，{} 成功", total, success);
    }
}
