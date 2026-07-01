package com.example.reggie.controller;

import java.io.File;
import java.io.IOException;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.reggie.common.R;

@RestController
@RequestMapping("/common")
public class CommonUploadController {

    @Value("${reggie.path}")
    private String basePath;

    @PostMapping("/upload")
    public R<String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            return R.error("文件为空");
        }
        File dir = new File(basePath);
        if (!dir.exists() && !dir.mkdirs()) {
            return R.error("上传目录创建失败");
        }
        String original = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename();
        String suffix = "";
        int dot = original.lastIndexOf('.');
        if (dot > -1) {
            suffix = original.substring(dot);
        }
        String fileName = UUID.randomUUID().toString().replace("-", "") + suffix;
        file.transferTo(new File(basePath + fileName));
        return R.success(fileName);
    }
}
