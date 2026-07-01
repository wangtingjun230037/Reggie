package com.example.reggie.controller;

import java.util.List;

import javax.servlet.http.HttpServletRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.reggie.common.R;
import com.example.reggie.entity.AddressBook;
import com.example.reggie.entity.User;
import com.example.reggie.service.AddressBookService;

@RestController
@RequestMapping("/addressBook")
public class AddressBookController {

    @Autowired
    private AddressBookService addressBookService;

    /**
     * 查询当前用户所有地址
     */
    @GetMapping("/list")
    public R<List<AddressBook>> list(HttpServletRequest request) {
        User user = (User) request.getSession().getAttribute("user");
        if (user == null) {
            return R.error("用户未登录");
        }

        LambdaQueryWrapper<AddressBook> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AddressBook::getUserId, user.getId());
        wrapper.orderByDesc(AddressBook::getUpdateTime);

        List<AddressBook> list = addressBookService.list(wrapper);
        return R.success(list);
    }

    /**
     * 查询最新修改的地址
     */
    @GetMapping("/lastUpdate")
    public R<AddressBook> lastUpdate(HttpServletRequest request) {
        User user = (User) request.getSession().getAttribute("user");
        if (user == null) {
            return R.error("用户未登录");
        }

        LambdaQueryWrapper<AddressBook> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AddressBook::getUserId, user.getId());
        wrapper.orderByDesc(AddressBook::getUpdateTime);
        wrapper.last("LIMIT 1");

        AddressBook addressBook = addressBookService.getOne(wrapper);
        return R.success(addressBook);
    }

    /**
     * 新增地址
     */
    @PostMapping
    public R<String> save(@RequestBody AddressBook addressBook, HttpServletRequest request) {
        User user = (User) request.getSession().getAttribute("user");
        if (user == null) {
            return R.error("用户未登录");
        }

        addressBook.setUserId(user.getId());
        addressBook.setCreateUser(user.getId());
        addressBook.setUpdateUser(user.getId());
        addressBook.setIsDeleted(0);
        if (addressBook.getIsDefault() == null) {
            addressBook.setIsDefault(0);
        }
        addressBookService.save(addressBook);
        return R.success("新增成功");
    }

    /**
     * 修改地址
     */
    @PutMapping
    public R<String> update(@RequestBody AddressBook addressBook, HttpServletRequest request) {
        User user = (User) request.getSession().getAttribute("user");
        if (user != null) {
            addressBook.setUpdateUser(user.getId());
        }
        addressBookService.updateById(addressBook);
        return R.success("修改成功");
    }

    /**
     * 删除地址
     */
    @DeleteMapping
    public R<String> delete(@RequestParam Long id) {
        addressBookService.removeById(id);
        return R.success("删除成功");
    }

    /**
     * 根据ID查询地址
     */
    @GetMapping("/{id}")
    public R<AddressBook> getById(@PathVariable Long id) {
        AddressBook addressBook = addressBookService.getById(id);
        if (addressBook == null) {
            return R.error("未找到地址");
        }
        return R.success(addressBook);
    }

    /**
     * 设置默认地址
     */
    @PutMapping("/default")
    public R<String> setDefault(@RequestBody AddressBook addressBook, HttpServletRequest request) {
        User user = (User) request.getSession().getAttribute("user");
        if (user == null) {
            return R.error("用户未登录");
        }

        // 先将所有地址设为非默认
        LambdaQueryWrapper<AddressBook> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AddressBook::getUserId, user.getId());
        AddressBook update = new AddressBook();
        update.setIsDefault(0);
        update.setUpdateUser(user.getId());
        addressBookService.update(update, wrapper);

        // 将指定地址设为默认
        addressBook.setIsDefault(1);
        addressBook.setUpdateUser(user.getId());
        addressBookService.updateById(addressBook);

        return R.success("设置成功");
    }

    /**
     * 获取默认地址
     */
    @GetMapping("/default")
    public R<AddressBook> getDefault(HttpServletRequest request) {
        User user = (User) request.getSession().getAttribute("user");
        if (user == null) {
            return R.error("用户未登录");
        }

        LambdaQueryWrapper<AddressBook> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AddressBook::getUserId, user.getId());
        wrapper.eq(AddressBook::getIsDefault, 1);

        AddressBook addressBook = addressBookService.getOne(wrapper);
        return R.success(addressBook);
    }
}
