package com.example.reggie.dto;

import com.example.reggie.entity.Setmeal;
import com.example.reggie.entity.SetmealDish;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

import java.util.ArrayList;
import java.util.List;

@Data
@ToString(callSuper = true)
@EqualsAndHashCode(callSuper = true)
public class SetmealDto extends Setmeal {

    private static final long serialVersionUID = 1L;

    private List<SetmealDish> setmealDishes = new ArrayList<>();

    // 套餐分类名称（联表 category 查询后填充，非数据库字段）
    private String categoryName;
}
