package com.example.reggie.controller;

import java.util.Map;
import java.util.Random;

import javax.servlet.http.HttpServletRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.example.reggie.common.R;
import com.example.reggie.entity.User;
import com.example.reggie.service.UserService;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/user")
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/sendMsg")
    public R<String> sendMsg(@RequestBody Map<String, String> map, HttpServletRequest request) {
        String phone = map.get("phone");
        if (phone != null && !phone.isEmpty()) {
            String code = generateCode();
            request.getSession().setAttribute("code", code);
            System.out.println("验证码: " + code);
            return R.success(code);
        }
        return R.error("发送失败");
    }

    @PostMapping("/login")
    public R<String> login(@RequestBody Map<String, String> map, HttpServletRequest request) {
        System.out.println("========================");
        System.out.println(map.get("phone"));
        System.out.println(map.get("code"));

        String sessionCode = (String) request.getSession().getAttribute("code");
        String inputCode = map.get("code");

        if (sessionCode == null || !sessionCode.equals(inputCode)) {
            return R.error("验证码错误");
        }

        QueryWrapper<User> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("phone", map.get("phone"));
        User user = userService.getOne(queryWrapper);

        if (user == null) {
            user = new User();
            user.setPhone(map.get("phone"));
            userService.save(user);
        }

        request.getSession().setAttribute("user", user);
        System.out.println(user);

        return R.success("登录成功");
    }

    @PostMapping("/loginout")
    public R<String> loginout(HttpServletRequest request) {
        request.getSession().removeAttribute("user");
        return R.success("退出成功");
    }

    @GetMapping("/get")
    public R<User> get(HttpServletRequest request) {
        User user = (User) request.getSession().getAttribute("user");
        if (user == null) {
            return R.error("用户未登录");
        }
        return R.success(user);
    }

    @PutMapping("/update")
    public R<String> update(@RequestBody User form, HttpServletRequest request) {
        User sessionUser = (User) request.getSession().getAttribute("user");
        if (sessionUser == null) {
            return R.error("用户未登录");
        }
        User update = new User();
        update.setId(sessionUser.getId());
        if (form.getName() != null) {
            update.setName(form.getName());
        }
        if (form.getPhone() != null) {
            update.setPhone(form.getPhone());
        }
        if (form.getSex() != null) {
            update.setSex(form.getSex());
        }
        if (form.getAvatar() != null) {
            update.setAvatar(form.getAvatar());
        }
        userService.updateById(update);
        // 同步刷新 session 中的用户信息
        User refreshed = userService.getById(sessionUser.getId());
        if (refreshed != null) {
            request.getSession().setAttribute("user", refreshed);
        }
        return R.success("修改成功");
    }

    private String generateCode() {
        Random random = new Random();
        StringBuilder code = new StringBuilder();
        for (int i = 0; i < 4; i++) {
            code.append(random.nextInt(10));
        }
        return code.toString();
    }

}