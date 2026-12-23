# 保留应用入口类
-keep class com.yaomanager.app.MainActivity { *; }

# 保留数据模型与序列化反射字段
-keep class com.yaomanager.app.model.** { *; }

# 保留接口契约与枚举反射调用
-keepclassmembers enum com.yaomanager.app.** {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}
