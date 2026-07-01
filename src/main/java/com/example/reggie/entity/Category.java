package com.example.reggie.entity;

import lombok.Data;
import lombok.ToString;
import java.io.Serializable;
import java.time.LocalDateTime;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.FieldFill;

@Data
@ToString
public class Category implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    private String name;

    private Integer type;

    private Integer sort;

    // @TableField(): 数据更新时自动填充策略
    // 插入时更新数据: FieldFill.INSERT
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    // 在其插入和更新时更新数据: FieldFill.INSERT_UPDATE
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;

    @TableField(fill = FieldFill.INSERT)
    private Long createUser;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private Long updateUser;
}