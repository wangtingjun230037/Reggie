package com.example.reggie.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.File;
import java.io.FileInputStream;

import javax.servlet.ServletOutputStream;
import javax.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/common")
public class CommonDownloadController {

    // 获取上传文件保存的根路径
    @Value("${reggie.path}")
    private String basePath;

    @GetMapping("/download")
    public void download(@RequestParam String name, HttpServletResponse response) {

        // 读取文件前几个字节，根据实际内容判断图片类型
        // 避免文件后缀名与真实格式不匹配导致浏览器拒绝渲染（例如 .jpg 后缀但实际是 PNG）
        java.io.File file = new File(basePath + name);
        String contentType = null;
        try (java.io.FileInputStream fis = new FileInputStream(file)) {
            byte[] header = new byte[8];
            int read = fis.read(header);
            if (read >= 8) {
                // PNG: 89 50 4E 47 0D 0A 1A 0A
                if ((header[0] & 0xFF) == 0x89 && (header[1] & 0xFF) == 0x50
                        && (header[2] & 0xFF) == 0x4E && (header[3] & 0xFF) == 0x47) {
                    contentType = "image/png";
                }
                // JPEG: FF D8 FF
                else if ((header[0] & 0xFF) == 0xFF && (header[1] & 0xFF) == 0xD8
                        && (header[2] & 0xFF) == 0xFF) {
                    contentType = "image/jpeg";
                }
                // GIF: 47 49 46 38
                else if ((header[0] & 0xFF) == 0x47 && (header[1] & 0xFF) == 0x49
                        && (header[2] & 0xFF) == 0x46 && (header[3] & 0xFF) == 0x38) {
                    contentType = "image/gif";
                }
            }
        } catch (Exception e) {
            System.err.println("读取文件头失败 " + e + name);
        }
        // 兜底：按后缀名判断
        if (contentType == null) {
            if (name.endsWith(".jpg") || name.endsWith(".jpeg")) {
                contentType = "image/jpeg";
            } else if (name.endsWith(".png")) {
                contentType = "image/png";
            } else if (name.endsWith(".gif")) {
                contentType = "image/gif";
            }
        }
        if (contentType != null) {
            response.setContentType(contentType);
        }

        // 新增 I/O 输入/输出异常捕获
        try (// basePath + name: 文件目录 + 文件名
             // File file = new File(basePath + name);
             // 读取文件, 生成图片文件的数据流
                FileInputStream fileInputStream = new FileInputStream(file);
                // 输出数据流
                ServletOutputStream outputStream = response.getOutputStream()) {
            ;

            int len = 0;
            // 字符数组, 用来存储图片的数据流
            byte[] bytes = new byte[1024];
            // 当输入数据流不为空, 循环读取数据流
            while ((len = fileInputStream.read(bytes)) != -1) {
                // 读取数据流
                outputStream.write(bytes, 0, len);
                // 刷新缓冲区, 加载图片
                outputStream.flush();
                // response.flushBuffer();
            }

        } catch (Exception e) {
            System.err.println("图片加载失败" + e + name);
        } catch (NoSuchFieldError e) {
            System.err.println("图片不存在" + e + name);
        }

        System.out.println(name + "加载成功");
    }

}