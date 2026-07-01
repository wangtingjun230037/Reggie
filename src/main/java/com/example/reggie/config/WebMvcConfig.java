package com.example.reggie.config;

import com.baomidou.mybatisplus.extension.plugins.MybatisPlusInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.PaginationInnerInterceptor;
import com.example.reggie.common.JacksonObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.mybatis.spring.annotation.MapperScan;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurationSupport;

import java.util.List;

@Slf4j
@Configuration
// 这里的包名必须指定一个文件夹
@MapperScan(basePackages = "com.example.reggie.mapper")
public class WebMvcConfig extends WebMvcConfigurationSupport {

    // 图片存储根路径，从 application.yml 的 reggie.path 读取
    // 避免硬编码绝对路径导致换机器后图片 404
    @org.springframework.beans.factory.annotation.Value("${reggie.path}")
    private String basePath;

    /**
     * 设置静态资源的访问呢路径
     *
     * @param registry
     */
    @Override
    protected void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 开始静态的资源映射
        registry.addResourceHandler("/backend/**")
                .addResourceLocations("classpath:/backend/")
                .setCachePeriod(0); // 开发期不缓存，改完立即生效
        registry.addResourceHandler("/front/**")
                .addResourceLocations("classpath:/front/")
                .setCachePeriod(0);
        // 图片静态资源映射：用配置的 basePath，不要硬编码
        registry.addResourceHandler("/common/download/**").addResourceLocations("file:" + basePath);
    }

    /**
     * 分页插件
     * 
     * @return
     */
    @Bean
    public MybatisPlusInterceptor mybatisPlusInterceptor() {
        MybatisPlusInterceptor mybatisPlusInterceptor = new MybatisPlusInterceptor();
        mybatisPlusInterceptor.addInnerInterceptor(new PaginationInnerInterceptor());
        return mybatisPlusInterceptor;
    }

    /**
     * 扩展mvc框架的消息转换器
     */
    @Override
    protected void extendMessageConverters(List<HttpMessageConverter<?>> converters) {
        log.info("扩展消息转换器...");
        // 创建消息转换器对象
        MappingJackson2HttpMessageConverter messageConverter = new MappingJackson2HttpMessageConverter();
        // 设置对象转换器，底层使用Jackson将Java对象转为json
        messageConverter.setObjectMapper(new JacksonObjectMapper());
        // 将上面的消息转换器对象追加到mvc框架的转换器集合中
        converters.add(0, messageConverter);
    }
}
