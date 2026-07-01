package com.example.reggie.controller;

// import java.time.LocalDateTime;

import javax.servlet.http.HttpServletRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.DigestUtils;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.reggie.common.PinyinUtil;
import com.example.reggie.common.R;
import com.example.reggie.entity.Employee;
import com.example.reggie.service.EmployeeService;

import lombok.extern.slf4j.Slf4j;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Slf4j
@RestController
@RequestMapping("/employee")
public class EmployeeController {

    @Autowired
    private EmployeeService employeeService;

    @PostMapping("/login")
    public R<Employee> login(HttpServletRequest request, @RequestBody Employee employee) {

        String password = employee.getPassword();
        String pw = DigestUtils.md5DigestAsHex(password.getBytes());

        LambdaQueryWrapper<Employee> wrapper = new LambdaQueryWrapper<Employee>();
        wrapper.eq(Employee::getUsername, employee.getUsername());
        Employee employeeServiceOne = employeeService.getOne(wrapper);

        if (employeeServiceOne == null) {
            return R.error("登录失败");
        }
        if (!(employeeServiceOne.getPassword().equals(pw))) {
            return R.error("密码错误");
        }

        if (employeeServiceOne.getStatus() == 0) {
            return R.error("员工已被禁用");
        }

        request.getSession().setAttribute("employee", employeeServiceOne);

        return R.success(employeeServiceOne);
    }

    @PostMapping("/logout")
    public R<String> logout(HttpServletRequest request) {
        // 清除session(缓存)中的对象

        // 获取缓存对象的结果
        // request.getSession().getAttribute("employee");
        // 更改代码逻辑, 在缓存未被清空的时候, 返回退出失败
        // if (request.getSession().getAttribute("employee") == null) {
        // return R.error("退出失败");
        // }
        // 尝试, 如果尝试的过程出现问题, 问题就会被抓取
        try {
            request.removeAttribute("employee");
        } catch (Exception e) {
            R.error(e.getMessage() + ",退出失败");
        }

        // 返回统一的实体类型 R , 并附上结果
        return R.success("退出成功");
    }

    @GetMapping("/page")
    public R<Page<?>> findPage(int page, int pageSize, String name) {

        // 创建分页对象, 确定实体类
        // 类名<实体类> 对象名 = new 类名<>(参数);
        // 如果类不需要和数据库映射, 则不需要指定实体类
        Page<Employee> pageInfo = new Page<>(page, pageSize);
        // 创建查询条件对象, 指定实体类
        QueryWrapper<Employee> wrapper = new QueryWrapper<>();

        // asc: 降序
        // desc: 升序
        // wrapper.orderByAsc("create_time");

        if (name != null && !name.isEmpty()) {
            // 同时支持中文模糊 + 拼音/首字母模糊
            wrapper.and(w -> w.like("name", name).or().like("name_py", name));
        }
        wrapper.orderByDesc("update_time");

        // 使用上述条件查询
        employeeService.page(pageInfo, wrapper);

        return R.success(pageInfo);
    }

    @PostMapping
    public R<String> save(HttpServletRequest request, @RequestBody Employee employee) {
        // 创建初始密码
        employee.setPassword(DigestUtils.md5DigestAsHex("123456".getBytes()));

        // employee.setCreateTime(LocalDateTime.now());
        // employee.setUpdateTime(LocalDateTime.now());

        // 获取添加人的id
        Employee em = (Employee) request.getSession().getAttribute("employee");
        employee.setCreateUser(em.getId());
        employee.setUpdateUser(em.getId());

        boolean save = employeeService.save(employee);

        if (save) {
            return R.success("新增员工成功");
        } else {
            return R.error("增加员工失败");
        }

    }

    @PutMapping
    public R<String> update(HttpServletRequest request, @RequestBody Employee employee) {

        Employee em = (Employee) request.getSession().getAttribute("employee");
        employee.setUpdateUser(em.getId());
        // employee.setUpdateTime(LocalDateTime.now());

        employeeService.updateById(employee);
        return R.success("员工信息修改成功");
    }

    @GetMapping("/{id}")
    public R<Employee> getById(@PathVariable(value = "id") Long id) {
        Employee em = employeeService.getById(id);
        if (em == null) {
            return R.error("没有查到员工的信息");
        }
        return R.success(em);
    }

}