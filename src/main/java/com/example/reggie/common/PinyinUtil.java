package com.example.reggie.common;

import net.sourceforge.pinyin4j.PinyinHelper;
import net.sourceforge.pinyin4j.format.HanyuPinyinCaseType;
import net.sourceforge.pinyin4j.format.HanyuPinyinOutputFormat;
import net.sourceforge.pinyin4j.format.HanyuPinyinToneType;
import net.sourceforge.pinyin4j.format.exception.BadHanyuPinyinOutputFormatCombination;

/**
 * 汉字转拼音工具。
 * - getPinyin("张三")      -> "zhangsan"
 * - getPinyin("zhang三")    -> "zhang3"   (非汉字字符原样保留)
 * - getInitials("张三")    -> "zs"       (首字母)
 * - getSearchKey("张三")   -> "zhangsanzs"  (全拼+首字母，方便 LIKE 模糊匹配)
 */
public class PinyinUtil {

    private static final HanyuPinyinOutputFormat FORMAT = new HanyuPinyinOutputFormat();
    static {
        FORMAT.setCaseType(HanyuPinyinCaseType.LOWERCASE);
        FORMAT.setToneType(HanyuPinyinToneType.WITHOUT_TONE);
    }

    /**
     * 将字符串转为「全拼（小写无音调）」。非汉字字符原样保留。
     * 例： "张三" -> "zhangsan", "A1号" -> "a1hao"
     */
    public static String getPinyin(String input) {
        if (input == null || input.isEmpty()) return "";
        StringBuilder sb = new StringBuilder();
        char[] chars = input.trim().toCharArray();
        for (char c : chars) {
            if (Character.toString(c).matches("[\\u4E00-\\u9FA5]+")) {
                try {
                    String[] arr = PinyinHelper.toHanyuPinyinStringArray(c, FORMAT);
                    if (arr != null && arr.length > 0) {
                        sb.append(arr[0]);
                    } else {
                        sb.append(c);
                    }
                } catch (BadHanyuPinyinOutputFormatCombination e) {
                    sb.append(c);
                }
            } else {
                sb.append(Character.toLowerCase(c));
            }
        }
        return sb.toString();
    }

    /**
     * 取首字母拼接（小写）。非汉字字符取其小写形式。
     * 例： "张三" -> "zs", "Hello 中国" -> "hello zhongguo" -> "hgzg"
     */
    public static String getInitials(String input) {
        if (input == null || input.isEmpty()) return "";
        StringBuilder sb = new StringBuilder();
        char[] chars = input.trim().toCharArray();
        for (char c : chars) {
            if (Character.toString(c).matches("[\\u4E00-\\u9FA5]+")) {
                try {
                    String[] arr = PinyinHelper.toHanyuPinyinStringArray(c, FORMAT);
                    if (arr != null && arr.length > 0) {
                        sb.append(arr[0].charAt(0));
                    }
                } catch (BadHanyuPinyinOutputFormatCombination e) {
                    // ignore
                }
            } else if (Character.isLetterOrDigit(c)) {
                sb.append(Character.toLowerCase(c));
            }
        }
        return sb.toString();
    }

    /**
     * 生成搜索 key：全拼 + 首字母。供数据库 name_py 字段存储，搜索时 LIKE 即可。
     * 例： "张三"   -> "zhangsanzs"
     *      "红烧肉" -> "hongshaorouhsr"
     */
    public static String getSearchKey(String input) {
        return getPinyin(input) + getInitials(input);
    }
}
