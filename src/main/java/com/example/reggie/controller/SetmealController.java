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
import com.example.reggie.dto.SetmealDto;
import com.example.reggie.entity.Category;
import com.example.reggie.entity.Dish;
import com.example.reggie.entity.Employee;
import com.example.reggie.entity.Setmeal;
import com.example.reggie.entity.SetmealDish;
import com.example.reggie.service.CategoryService;
import com.example.reggie.service.DishService;
import com.example.reggie.service.SetmealDishService;
import com.example.reggie.service.SetmealService;

@RestController
@RequestMapping("/setmeal")
public class SetmealController {

    @Autowired
    private SetmealService setmealService;

    @Autowired
    private SetmealDishService setmealDishService;

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private DishService dishService;

    /**
     * 根据分类ID和状态查询套餐列表
     * 
     * @param categoryId 分类ID
     * @param status     状态（0:停用 1:启用）
     * @return 套餐列表
     */
    @RequestMapping("/list")
    public R<List<SetmealDto>> list(@RequestParam Long categoryId, @RequestParam Integer status) {
        QueryWrapper<Setmeal> wrapper = new QueryWrapper<>();
        wrapper.eq("category_id", categoryId);
        wrapper.eq("status", status);

        List<Setmeal> setmeals = setmealService.list(wrapper);

        List<SetmealDto> dtoList = new ArrayList<>();
        if (setmeals == null || setmeals.isEmpty()) {
            return R.success(dtoList);
        }

        List<Long> setmealIds = new ArrayList<>();
        for (Setmeal setmeal : setmeals) {
            setmealIds.add(setmeal.getId());
        }

        List<SetmealDish> dishList = setmealDishService.list(
            new QueryWrapper<SetmealDish>().in("setmeal_id", setmealIds)
        );
        java.util.Map<Long, List<SetmealDish>> dishGroup = new java.util.HashMap<>();
        for (SetmealDish sd : dishList) {
            dishGroup.computeIfAbsent(sd.getSetmealId(), k -> new ArrayList<>()).add(sd);
        }

        for (Setmeal setmeal : setmeals) {
            SetmealDto dto = new SetmealDto();
            org.springframework.beans.BeanUtils.copyProperties(setmeal, dto);
            dto.setSetmealDishes(dishGroup.getOrDefault(setmeal.getId(), new ArrayList<>()));
            dtoList.add(dto);
        }
        return R.success(dtoList);
    }

    /**
     * 根据套餐ID获取套餐包含的菜品列表
     * 
     * @param id 套餐ID
     * @return 菜品列表
     */
    @RequestMapping("/dish/{id}")
    public R<List<SetmealDish>> getDishList(@PathVariable Long id) {
        System.out.println("套餐ID: " + id);

        QueryWrapper<SetmealDish> wrapper = new QueryWrapper<>();
        // 条件: setmeal_id=变量id
        wrapper.eq("setmeal_id", id);

        List<SetmealDish> list = setmealDishService.list(wrapper);

        // 批量查询 Dish 表，填充每个菜品的 image 字段，供前端详情页显示图片
        if (list != null && !list.isEmpty()) {
            java.util.Set<Long> dishIds = new java.util.HashSet<>();
            for (SetmealDish sd : list) {
                if (sd.getDishId() != null) {
                    dishIds.add(sd.getDishId());
                }
            }
            java.util.Map<Long, String> dishImageMap = new java.util.HashMap<>();
            if (!dishIds.isEmpty()) {
                List<Dish> dishes = dishService.listByIds(dishIds);
                for (Dish d : dishes) {
                    dishImageMap.put(d.getId(), d.getImage());
                }
            }
            for (SetmealDish sd : list) {
                if (sd.getDishId() != null) {
                    sd.setImage(dishImageMap.get(sd.getDishId()));
                }
            }
        }

        return R.success(list);
    }

    @GetMapping("/page")
    public R<Page<SetmealDto>> page(int page, int pageSize, String name, Long categoryId) {
        Page<Setmeal> pageInfo = new Page<>(page, pageSize);
        QueryWrapper<Setmeal> wrapper = new QueryWrapper<>();

        if (name != null && !name.isEmpty()) {
            wrapper.and(w -> w.like("name", name).or().like("name_py", name));
        }
        if (categoryId != null) {
            wrapper.eq("category_id", categoryId);
        }
        wrapper.orderByDesc("update_time");

        setmealService.page(pageInfo, wrapper);

        // 转换为 SetmealDto 分页，并填充 categoryName
        Page<SetmealDto> dtoPage = new Page<>(pageInfo.getCurrent(), pageInfo.getSize(), pageInfo.getTotal());
        List<Setmeal> records = pageInfo.getRecords();
        if (records != null && !records.isEmpty()) {
            // 收集所有 categoryId（Setmeal.categoryId 为 Long），批量查询分类名
            java.util.Set<Long> categoryIds = new java.util.HashSet<>();
            for (Setmeal s : records) {
                if (s.getCategoryId() != null) {
                    categoryIds.add(s.getCategoryId());
                }
            }
            java.util.Map<Long, String> categoryNameMap = new java.util.HashMap<>();
            if (!categoryIds.isEmpty()) {
                List<Category> categories = categoryService.listByIds(categoryIds);
                for (Category c : categories) {
                    categoryNameMap.put(c.getId(), c.getName());
                }
            }
            // 拷贝属性并填充 categoryName
            List<SetmealDto> dtoRecords = new ArrayList<>();
            for (Setmeal s : records) {
                SetmealDto dto = new SetmealDto();
                org.springframework.beans.BeanUtils.copyProperties(s, dto);
                dto.setCategoryName(categoryNameMap.get(s.getCategoryId()));
                dtoRecords.add(dto);
            }
            dtoPage.setRecords(dtoRecords);
        }
        return R.success(dtoPage);
    }

    @DeleteMapping
    public R<String> delete(@RequestParam List<Long> ids) {
        setmealService.removeByIds(ids);
        return R.success("删除成功");
    }

    @PutMapping
    public R<String> update(HttpServletRequest request, @RequestBody Setmeal setmeal) {
        Long operatorId = resolveOperatorId(request);
        setmeal.setUpdateUser(operatorId);
        if (setmeal.getName() != null) {
            setmeal.setNamePy(com.example.reggie.common.PinyinUtil.getSearchKey(setmeal.getName()));
        }
        setmealService.updateById(setmeal);
        return R.success("修改成功");
    }

    @PostMapping
    public R<String> save(HttpServletRequest request, @RequestBody SetmealDto setmealDto) {
        Long operatorId = resolveOperatorId(request);
        setmealDto.setCreateUser(operatorId);
        setmealDto.setUpdateUser(operatorId);
        if (setmealDto.getName() != null) {
            setmealDto.setNamePy(com.example.reggie.common.PinyinUtil.getSearchKey(setmealDto.getName()));
        }
        setmealService.saveWithDish(setmealDto);
        return R.success("新增成功");
    }

    private Long resolveOperatorId(HttpServletRequest request) {
        Employee employee = (Employee) request.getSession().getAttribute("employee");
        if (employee != null) {
            return employee.getId();
        }
        Object userAttr = request.getSession().getAttribute("user");
        if (userAttr instanceof com.example.reggie.entity.User) {
            return ((com.example.reggie.entity.User) userAttr).getId();
        }
        return 1L;
    }

    @GetMapping("/{id}")
    public R<Object> getById(@PathVariable Long id) {
        Setmeal setmeal = setmealService.getById(id);
        if (setmeal == null) {
            return R.error("未找到套餐");
        }
        // 组装返回：套餐主表 + 关联的菜品列表（setmeal_dish 表）
        java.util.Map<String, Object> data = new java.util.HashMap<>();
        data.put("id", setmeal.getId());
        data.put("categoryId", setmeal.getCategoryId());
        data.put("name", setmeal.getName());
        data.put("price", setmeal.getPrice());
        data.put("status", setmeal.getStatus());
        data.put("code", setmeal.getCode());
        data.put("description", setmeal.getDescription());
        data.put("image", setmeal.getImage());
        data.put("createTime", setmeal.getCreateTime());
        data.put("updateTime", setmeal.getUpdateTime());
        data.put("createUser", setmeal.getCreateUser());
        data.put("updateUser", setmeal.getUpdateUser());
        data.put("isDeleted", setmeal.getIsDeleted());
        // 从 setmeal_dish 表查关联菜品
        java.util.List<SetmealDish> setmealDishes = setmealDishService.list(
            new QueryWrapper<SetmealDish>().eq("setmeal_id", id)
        );
        data.put("setmealDishes", setmealDishes);
        return R.success(data);
    }

    @PostMapping("/status/{status}")
    public R<String> updateStatus(@PathVariable Integer status, @RequestParam List<Long> ids) {
        Setmeal setmeal = new Setmeal();
        setmeal.setStatus(status);
        QueryWrapper<Setmeal> wrapper = new QueryWrapper<>();
        wrapper.in("id", ids);
        setmealService.update(setmeal, wrapper);
        return R.success("修改成功");
    }
}
