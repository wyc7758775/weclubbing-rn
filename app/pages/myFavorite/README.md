# 我的收藏(合并)

### 文件结构
* components -> UI组件（可复用）
    * CFatlist.js
* renders -> 业务组件
    * Title.js: 标题
    * Tab.js: 横向分类
    * Item.js: 五种类型的item
    * List.js: 操作逻辑都在这里
    * Container.js: 容器组件
* images -> 如名
* pages
    * clerkFavorite: 名片列表
    * searchFavorite: 搜索收藏功能


### 2020/8/28
卧槽，写着写着，发现我这样写item就是一坨屎啊。积累经验了。主要是itemContainer和item之间的责任区分不明显,有点为了分组件而分组件了。
可读性和维护性都很低。

### 2020/9/14
以后index.js学习大佬的组件的思路，只负责把组件的功能暴露出去，而不在这里直接写组件。

item写得垃圾得原因就是逻辑判断Item和itemContainer上都有。处理问题你两个都要看。所以是垃圾
