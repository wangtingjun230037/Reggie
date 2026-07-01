package com.example.reggie.controller;

import java.util.ArrayList;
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

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.reggie.common.R;
import com.example.reggie.dto.DishDto;
import com.example.reggie.entity.Category;
import com.example.reggie.entity.Dish;
import com.example.reggie.entity.DishFlavor;
import com.example.reggie.entity.Employee;
import com.example.reggie.service.CategoryService;
import com.example.reggie.service.DishService;

@RestController
@RequestMapping("/dish")
public class DishController {

    @Autowired
    private DishService dishService;

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private com.example.reggie.mapper.DishFlavorMapper dishFlavorMapper;

    @RequestMapping("/list")
    public R<List<DishDto>> list(Long categoryId, Integer status) {
        QueryWrapper<Dish> wrapper = new QueryWrapper<>();
        wrapper.eq("category_id", categoryId);
        wrapper.eq("status", status == null ? 1 : status);
        List<Dish> dishes = dishService.list(wrapper);

        List<DishDto> dtoList = new ArrayList<>();
        if (dishes == null || dishes.isEmpty()) {
            return R.success(dtoList);
        }

        List<Long> dishIds = new ArrayList<>();
        for (Dish dish : dishes) {
            dishIds.add(dish.getId());
        }

        List<DishFlavor> flavorList = dishFlavorMapper.selectList(
            new QueryWrapper<DishFlavor>().in("dish_id", dishIds)
        );
        java.util.Map<Long, List<DishFlavor>> flavorGroup = new java.util.HashMap<>();
        for (DishFlavor flavor : flavorList) {
            flavorGroup.computeIfAbsent(flavor.getDishId(), k -> new ArrayList<>()).add(flavor);
        }

        for (Dish dish : dishes) {
            DishDto dto = new DishDto();
            org.springframework.beans.BeanUtils.copyProperties(dish, dto);
            dto.setFlavors(flavorGroup.getOrDefault(dish.getId(), new ArrayList<>()));
            dtoList.add(dto);
        }
        return R.success(dtoList);
    }

    @GetMapping("/page")
    public R<Page<DishDto>> page(int page, int pageSize, String name, Long categoryId) {
        Page<Dish> pageInfo = new Page<>(page, pageSize);
        QueryWrapper<Dish> wrapper = new QueryWrapper<>();

        if (name != null && !name.isEmpty()) {
            wrapper.and(w -> w.like("name", name).or().like("name_py", name));
        }
        if (categoryId != null) {
            wrapper.eq("category_id", categoryId);
        }
        wrapper.orderByDesc("update_time");

        dishService.page(pageInfo, wrapper);

        // 转换为 DishDto 分页，并填充 categoryName
        Page<DishDto> dtoPage = new Page<>(pageInfo.getCurrent(), pageInfo.getSize(), pageInfo.getTotal());
        List<Dish> records = pageInfo.getRecords();
        if (records != null && !records.isEmpty()) {
            // 收集所有 categoryId（Dish.categoryId 为 String），批量查询分类名
            java.util.Set<Long> categoryIds = new java.util.HashSet<>();
            for (Dish d : records) {
                if (d.getCategoryId() != null && !d.getCategoryId().isEmpty()) {
                    try {
                        categoryIds.add(Long.valueOf(d.getCategoryId()));
                    } catch (NumberFormatException ignore) {}
                }
            }
            java.util.Map<String, String> categoryNameMap = new java.util.HashMap<>();
            if (!categoryIds.isEmpty()) {
                List<Category> categories = categoryService.listByIds(categoryIds);
                for (Category c : categories) {
                    categoryNameMap.put(String.valueOf(c.getId()), c.getName());
                }
            }
            // 拷贝属性并填充 categoryName
            List<DishDto> dtoRecords = new ArrayList<>();
            for (Dish d : records) {
                DishDto dto = new DishDto();
                org.springframework.beans.BeanUtils.copyProperties(d, dto);
                dto.setCategoryName(categoryNameMap.get(d.getCategoryId()));
                dtoRecords.add(dto);
            }
            dtoPage.setRecords(dtoRecords);
        }
        return R.success(dtoPage);
    }

    @DeleteMapping
    public R<String> delete(@RequestParam List<Long> ids) {
        dishService.removeByIds(ids);
        return R.success("删除成功");
    }

    @PutMapping
    public R<String> update(HttpServletRequest request, @RequestBody Dish dish) {
        Employee employee = (Employee) request.getSession().getAttribute("employee");
        dish.setUpdateUser(employee.getId());
        if (dish.getName() != null) {
            dish.setNamePy(com.example.reggie.common.PinyinUtil.getSearchKey(dish.getName()));
        }
        dishService.updateById(dish);
        return R.success("修改成功");
    }

    @PostMapping
    public R<String> save(HttpServletRequest request, @RequestBody Dish dish) {
        Employee employee = (Employee) request.getSession().getAttribute("employee");
        dish.setCreateUser(employee.getId());
        dish.setUpdateUser(employee.getId());
        dishService.save(dish);
        return R.success("新增成功");
    }

    @GetMapping("/{id}")
    public R<Object> getById(@PathVariable Long id) {
        Dish dish = dishService.getById(id);
        if (dish == null) {
            return R.error("未找到菜品");
        }
        // 组装返回：菜品主表 + 关联的口味列表（dish_flavor 表）
        java.util.Map<String, Object> data = new java.util.HashMap<>();
        data.put("id", dish.getId());
        data.put("name", dish.getName());
        data.put("categoryId", dish.getCategoryId());
        data.put("price", dish.getPrice());
        data.put("code", dish.getCode());
        data.put("image", dish.getImage());
        data.put("description", dish.getDescription());
        data.put("status", dish.getStatus());
        data.put("sort", dish.getSort());
        data.put("createTime", dish.getCreateTime());
        data.put("updateTime", dish.getUpdateTime());
        data.put("createUser", dish.getCreateUser());
        data.put("updateUser", dish.getUpdateUser());
        data.put("isDeleted", dish.getIsDeleted());
        // 从 dish_flavor 表查口味（按 dish_id 过滤）
        java.util.List<com.example.reggie.entity.DishFlavor> flavors = dishFlavorMapper.selectList(
            new QueryWrapper<com.example.reggie.entity.DishFlavor>().eq("dish_id", id)
        );
        data.put("flavors", flavors);
        return R.success(data);
    }

    @PostMapping("/status/{status}")
    public R<String> updateStatus(@PathVariable Integer status, @RequestParam List<Long> ids) {
        Dish dish = new Dish();
        dish.setStatus(status);
        QueryWrapper<Dish> wrapper = new QueryWrapper<>();
        wrapper.in("id", ids);
        dishService.update(dish, wrapper);
        return R.success("修改成功");
    }

}