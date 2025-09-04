## 1.1  List规范与说明
此List包含了LargeList, WaterfallList两种，尽量保证了api的命名和官方的一致
*  必须指定每一项的高度，item的高度，section的高度可以不指定，不指定代表高度为0
* 不能手动开启刷新和开始加载
* 可以通过onRefresh中的回调结束刷新，也可以通过ref的方式结束刷新，加载相同

## 1.2 api定义
|api|类型说明|说明|
|----|----|---|
|data|array|元数据|
|renderItem|item|列表item|
|ListEmptyComponent|()=> React.ReactElement|列表为空时的渲染组件|
|ListHeaderComponent|()=> React.ReactElement|头部组件|
|onRefresh|fun|下拉刷新|
|onEndReached|fun|上拉加载结束回调|
|itemHeight|num|默认item高度,如果data中的item没有height就要这个值|
|loadingCompleted|bool|上拉数据是否已经全部完成|

## 1.3 提供的方法
|api|函数定义|说明|
|----|----|---|
|scrollToEnd|list.scrollToEnd(height:number)|跳转到底部|
|scrollToStart|list.scrollToStart()|跳转到顶部|
|endRefresh|endRefresh()|结束刷新|
|endEndReached|endEndReached()|结束上拉加载|
