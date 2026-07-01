package com.example.reggie.dto;

import com.example.reggie.entity.Dish;
import com.example.reggie.entity.DishFlavor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

import java.util.ArrayList;
import java.util.List;

@Data
@ToString(callSuper = true)
@EqualsAndHashCode(callSuper = true)
public class DishDto extends Dish {

    private static final long serialVersionUID = 1L;

    private List<DishFlavor> flavors = new ArrayList<>();

    // 菜品分类名称（联表 category 查询后填充，非数据库字段）
    private String categoryName;
}
