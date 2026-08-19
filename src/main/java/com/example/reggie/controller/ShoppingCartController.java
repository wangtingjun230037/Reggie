package com.example.reggie.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.reggie.common.R;
import com.example.reggie.entity.ShoppingCart;
import com.example.reggie.service.ShoppingCartService;

import java.time.LocalDateTime;
import java.util.List;

import javax.servlet.http.HttpServletRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/shoppingCart")
public class ShoppingCartController {

    @Autowired
    private ShoppingCartService shoppingCartService;

    @GetMapping("/list")
    public R<List<ShoppingCart>> list(HttpServletRequest request) {
        com.example.reggie.entity.User user = (com.example.reggie.entity.User) request.getSession()
                .getAttribute("user");
        // 用户未登录时返回空列表，避免 NPE 导致前端购物车数量无法显示
        if (user == null) {
            return R.success(java.util.Collections.emptyList());
        }
        LambdaQueryWrapper<ShoppingCart> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShoppingCart::getUserId, user.getId());
        wrapper.orderByDesc(ShoppingCart::getCreateTime);
        return R.success(shoppingCartService.list(wrapper));
    }

    @PostMapping("/add")
    public R<ShoppingCart> add(@RequestBody ShoppingCart shoppingCart, HttpServletRequest request) {
        com.example.reggie.entity.User user = (com.example.reggie.entity.User) request.getSession()
                .getAttribute("user");
        if (user == null) {
            return R.error("用户未登录");
        }
        shoppingCart.setUserId(user.getId());

        // 查询当前用户购物车中是否已存在相同菜品/套餐（含口味）
        LambdaQueryWrapper<ShoppingCart> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShoppingCart::getUserId, user.getId());
        if (shoppingCart.getDishId() != null) {
            wrapper.eq(ShoppingCart::getDishId, shoppingCart.getDishId());
            wrapper.eq(shoppingCart.getDishFlavor() != null, ShoppingCart::getDishFlavor, shoppingCart.getDishFlavor());
        } else if (shoppingCart.getSetmealId() != null) {
            wrapper.eq(ShoppingCart::getSetmealId, shoppingCart.getSetmealId());
        }
        ShoppingCart existing = shoppingCartService.getOne(wrapper);

        if (existing != null) {
            // 已存在，数量+1
            existing.setNumber(existing.getNumber() + 1);
            shoppingCartService.updateById(existing);
            return R.success(existing);
        } else {
            // 不存在，新增
            shoppingCart.setNumber(1);
            shoppingCart.setCreateTime(LocalDateTime.now());
            shoppingCartService.save(shoppingCart);
            return R.success(shoppingCart);
        }
    }

    @PostMapping("/sub")
    public R<ShoppingCart> sub(@RequestBody ShoppingCart shoppingCart, HttpServletRequest request) {
        com.example.reggie.entity.User user = (com.example.reggie.entity.User) request.getSession()
                .getAttribute("user");
        if (user == null) {
            return R.error("用户未登录");
        }
        LambdaQueryWrapper<ShoppingCart> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShoppingCart::getUserId, user.getId());
        if (shoppingCart.getDishId() != null) {
            wrapper.eq(ShoppingCart::getDishId, shoppingCart.getDishId());
            wrapper.eq(shoppingCart.getDishFlavor() != null, ShoppingCart::getDishFlavor, shoppingCart.getDishFlavor());
        } else if (shoppingCart.getSetmealId() != null) {
            wrapper.eq(ShoppingCart::getSetmealId, shoppingCart.getSetmealId());
        }
        ShoppingCart cart = shoppingCartService.getOne(wrapper);
        if (cart != null) {
            if (cart.getNumber() > 1) {
                // 数量大于1，减1
                cart.setNumber(cart.getNumber() - 1);
                shoppingCartService.updateById(cart);
            } else {
                // 数量为1，删除该条记录
                shoppingCartService.removeById(cart.getId());
                cart.setNumber(0);
            }
            return R.success(cart);
        }
        return R.error("购物车中未找到该商品");
    }

    @DeleteMapping("/clean")
    public R<String> clean() {
        shoppingCartService.remove(new LambdaQueryWrapper<>());
        return R.success("清空成功");
    }

}
