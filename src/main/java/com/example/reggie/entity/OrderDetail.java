package com.example.reggie.entity;

import java.io.Serializable;
import java.math.BigDecimal;

import lombok.Data;

@Data
public class OrderDetail implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    // 名字
    private String name;

    // 名称拼音索引(全拼+首字母)，用于拼音/首字母搜索
    private String namePy;

    // 图片
    private String image;

    // 订单id
    private Long orderId;

    // 菜品id
    private Long dishId;

    // 套餐id
    private Long setmealId;

    // 口味
    private String dishFlavor;

    // 数量
    private Integer number;

    // 金额
    private BigDecimal amount;
}
