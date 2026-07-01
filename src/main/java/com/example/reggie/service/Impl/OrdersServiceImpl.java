package com.example.reggie.service.Impl;

import org.springframework.stereotype.Service;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.reggie.entity.Orders;
import com.example.reggie.mapper.OrdersMapper;
import com.example.reggie.service.OrdersService;

@Service
public class OrdersServiceImpl extends ServiceImpl<OrdersMapper, Orders>
        implements OrdersService {
}
