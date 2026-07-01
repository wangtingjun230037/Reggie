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
import org.springframework.web.bind.annotation.RestController;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.reggie.common.R;
import com.example.reggie.entity.Category;
import com.example.reggie.entity.Employee;
import com.example.reggie.service.CategoryService;

@RestController
@RequestMapping("/category")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    @RequestMapping("/page")
    public R<Page<Category>> page(int page, int pageSize) {
        Page<Category> pageInfo = new Page<>(page, pageSize);

        QueryWrapper<Category> queryWrapper = new QueryWrapper<>();
        queryWrapper.orderByAsc("sort");

        categoryService.page(pageInfo, queryWrapper);
        return R.success(pageInfo);
    }

    @PostMapping
    public R<String> insert(HttpServletRequest request, @RequestBody Category category) {
        // 获取当前用户信息
        Employee employee = (Employee) request.getSession().getAttribute("employee");
        category.setUpdateUser(employee.getId());
        category.setCreateUser(employee.getId());
        // 保存新增的分类数据
        categoryService.save(category);
        return R.success("新增成功");
    }

    @PutMapping
    public R<String> update(HttpServletRequest request, @RequestBody Category category) {
        Employee employee = (Employee) request.getSession().getAttribute("employee");
        category.setUpdateUser(employee.getId());

        categoryService.updateById(category);
        return R.success("修改成功");
    }

    @DeleteMapping
    public R<String> delete(Long id) {
        categoryService.removeById(id);
        return R.success("删除成功");
    }

    @GetMapping("/list")
    public R<List<Category>> list() {
        // 查询条件
        QueryWrapper<Category> wrapper = new QueryWrapper<>();
        // 查询结果
        List<Category> list = categoryService.list(wrapper);

        return R.success(list);
    }

    @GetMapping("/{id}")
    public R<Category> getById(@PathVariable Long id) {
        Category category = categoryService.getById(id);
        if (category == null) {
            return R.error("未找到分类");
        }
        return R.success(category);
    }
}
