
package com.example.reggie.entity;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.baomidou.mybatisplus.annotation.FieldFill;

import com.baomidou.mybatisplus.annotation.TableField;

import lombok.ToString;

import lombok.Data;

@Data
@ToString
public class Dish implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;
    private String name;
    private String categoryId;
    private Double price;
    private String code;
    private String image;
    private String description;
    private Integer status;
    private Integer sort;
    // 名称拼音索引：全拼+首字母，用于拼音/首字母搜索
    private String namePy;
    // 插入时更新数据
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    // 在其插入和更新时更新数据
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;

    @TableField(fill = FieldFill.INSERT)
    private Long createUser;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private Long updateUser;
    private Integer isDeleted;
}