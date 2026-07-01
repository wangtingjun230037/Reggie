# 地图拖动选点设计（外卖App式）

## 背景
当前 address-edit.html 的地图功能采用"点击地图选点"交互，手机端体验不佳。
改为美团/饿了么式"拖动地图、中心准星自动选点"。

## 目标
- 单手拖动地图即可选址，所见即所得
- 准星始终对准屏幕中心，松开手指自动获取地址
- 保留顶部搜索框与确认地址按钮

## 设计

### 交互流程
```
打开地图 → 定位到当前位置 → 中心准星对准 → 底部显示当前地址
      ↓
拖动地图 → 准星始终在中心 → 底部提示"松开手指后定位"
      ↓
松开手指(dragend) → 反地理编码 → 底部显示新地址
      ↓
点"确认地址" → 填入表单
```

### 改动点（address-edit.html + address-edit.css）

1. **DOM**：在 mapContainer 内部叠加一个固定居中的准星图标（📍，底部尖角对准中心）
2. **事件改造**：
   - 移除 `mapInstance.on('click', ...)` 点击选点
   - 移除 `placeMarker` 方法和 `marker` 变量（准星取代 Marker）
   - 新增 `mapInstance.on('dragging', ...)` 显示"松开手指后定位"
   - 新增 `mapInstance.on('dragend', ...)` 取 getCenter() 做反地理编码
3. **初始选址**：定位/默认中心确定后立即做一次反地理编码，底部默认有地址
4. **搜索选中**：selectTip 不再 placeMarker，改为 setCenter，准星自动跟随
5. **CSS**：准星 `position:absolute; top:50%; left:50%; transform:translate(-50%,-100%); z-index:5; pointer-events:none;`

### 保留不变
- 顶部搜索框、搜索建议列表
- 确认地址按钮逻辑
- 安全密钥与 SDK 加载逻辑

### 边界情况
- 定位失败：保持默认北京天安门，准星照常工作
- 反地理编码失败：底部显示"未能获取地址，请重试"
- 拖动期间不重复请求，仅 dragend 时请求一次
