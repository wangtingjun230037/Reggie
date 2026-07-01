package com.example.reggie.common;

import java.time.LocalDateTime;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;

import org.apache.ibatis.reflection.MetaObject;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.baomidou.mybatisplus.core.handlers.MetaObjectHandler;

@Component
public class MyMetaObjectHandler implements MetaObjectHandler {

    @Override
    public void insertFill(MetaObject metaObject) {
        Long userId = currentUserId();
        if (metaObject.hasSetter("createTime")) {
            metaObject.setValue("createTime", LocalDateTime.now());
        }
        if (metaObject.hasSetter("updateTime")) {
            metaObject.setValue("updateTime", LocalDateTime.now());
        }
        if (userId != null) {
            if (metaObject.hasSetter("createUser")) {
                metaObject.setValue("createUser", userId);
            }
            if (metaObject.hasSetter("updateUser")) {
                metaObject.setValue("updateUser", userId);
            }
        }
    }

    @Override
    public void updateFill(MetaObject metaObject) {
        Long userId = currentUserId();
        if (metaObject.hasSetter("updateTime")) {
            metaObject.setValue("updateTime", LocalDateTime.now());
        }
        if (userId != null && metaObject.hasSetter("updateUser")) {
            metaObject.setValue("updateUser", userId);
        }
    }

    /**
     * 从当前请求的 session 中读取登录员工 id。
     * 没有可用的 request/employee 时返回 null，调用方据此决定是否写入用户字段。
     */
    private Long currentUserId() {
        RequestAttributes attrs = RequestContextHolder.getRequestAttributes();
        if (!(attrs instanceof ServletRequestAttributes)) {
            return null;
        }
        HttpServletRequest request = ((ServletRequestAttributes) attrs).getRequest();
        HttpSession session = request.getSession(false);
        if (session == null) {
            return null;
        }
        Object employee = session.getAttribute("employee");
        if (employee == null) {
            return null;
        }
        try {
            return (Long) employee.getClass().getMethod("getId").invoke(employee);
        } catch (ReflectiveOperationException ex) {
            return null;
        }
    }
}
