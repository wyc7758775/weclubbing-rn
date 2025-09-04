/**
 @activeName: 强性能list
 @description: 添加瀑布流
 @author: 吴雨村
 @time: 2021-09-01 11:04:52
 **/
import React, { PureComponent } from 'react'
import { View, Animated, StyleSheet, DeviceEventEmitter, ActivityIndicator } from "react-native"
import { LargeList } from "react-native-largelist-v3"
import { WaterfallList } from './waterfall/WaterfallList'
import PropTypes from 'prop-types'
import NomalEmpty from "../../empty/NomalEmpty"
import Display from '../../core/Display'
import RefreshLogo from './Refresh'
import styles from "../../core/styles";
import LoadingFooter from './LoadingFooter'
import * as _ from 'lodash';

import { ChineseWithLastDateFooter } from "react-native-spring-scrollview/Customize";
import TextView from "../TextView";
import DefaultSkeleton from './skeletons'

export {default as DefaultSkeleton} from './skeletons'

export default class ZSList extends PureComponent {

  static defaultProps = {
    type: 'largeList',
    data: { items: [] },
    initItemHeight: 160,
    heightForSection: 0,
    numGround: 1, // 默认一行一列
    wrapStyles: {},
    currentWrapIndex: 0,
    children: null,
    isShowOffset: false,
    iniPageIndex: 1,
    initData: null,
    // requestNetworkData: () => {
    // },
    heightForItem: () => 100,
    renderFooter: () => <View />,
    stickyContent: () => <View />,
    shrinkHeight: 0,
    numColumns: 2,
    isLoadingContent: false,
    oneTimeLoad: false,
    isShowNormalEmptyView: true,
    loadingStatus: 'int',
    scrollEnabled: true,
    hiddenNoMore: false,
    pageLimit: 20
  }
  static props = {
    type: PropTypes.oneOf(['largeList', 'waterfallList']), // PropTypes.oneOf(['timing', 'spring']),
    initData: PropTypes.any, // 初始化数据
    renderHeader: PropTypes.any, // 头部可选组件
    renderFooter: PropTypes.any, // 尾部可选组件
    iniPageIndex: PropTypes.number, // 初始化索引值
    onScroll: PropTypes.func, // 监听滑动
    requestNetworkData: PropTypes.func, // 拉去数据列表, 需要返回的是Promise数据
    numGround: PropTypes.number, // 列数 LargetList中用到的
    waterfallItemStyles: PropTypes.any, // 一行多列item的样式
    wrapStyles: PropTypes.any, // 整个列表容器的样式 -> 想要持久化多个list中的item；格式 children: [{'renderIndexPath': '','requestNetworkData': ''}}
    currentWrapIndex: PropTypes.number, // 切换list，根据你要悬浮的类别当前的索引值
    isShowOffset: PropTypes.bool, // 是否显示距离底部的高度
    onNativeContentOffsetExtract: PropTypes.any, // 原生偏移量
    contentStyle: PropTypes.any, // 容器的样式，谨慎修改
    oneTimeLoad: PropTypes.bool, // 是否一次性加完数据的，不需要下拉刷新和加载更多
    onRefreshCallBackFunction: PropTypes.void, // 下拉刷新的回调函数
    loadingStatus: PropTypes.oneOf(['int', 'loading', 'content']), // 列表当前加载的状态, 初始化 - 加载中 - 加载完成
    skeletons: PropTypes.array, // 骨架屏表，如果是多个的话，就对应传进来的tab列表
    noMorerenderTextColor: PropTypes.string, // 没有更多的文本颜色
    callbackRequestNetworkVoid: PropTypes.func,
    scrollEnabled: PropTypes.bool, // 是否给滑动
    pageLimit: PropTypes.number, // 分页，每页的数据limit
    /*
    * largetList
    * */
    initItemHeight: PropTypes.number, // 列表item的高度, 在你item是固定高度的情况下;一行多列的情况下面只能通过这个进行调整
    renderIndexPath: PropTypes.func, // 列表item
    renderSection: PropTypes.func, // 粘泥头部StickyHeader
    heightForSection: PropTypes.number, // !粘泥头部StickyHeader的高度, 如果需要有粘的头部的话，必须要有高度
    children: PropTypes.any,
    isShowNormalEmptyView: PropTypes.bool, // 是否展示空省却图
    /**
     * waterfallList
     * */
    renderItem: PropTypes.any,
    groupCount: PropTypes.number, // 看文档，预览的组数
    heightForItem: PropTypes.func,
    shrinkHeight: PropTypes.number, // 要收缩的高度，剩余的高度会悬浮在列表上面
    numColumns: PropTypes.number, // 瀑布流列数
    stickContentShrinkHeight: PropTypes.number, // 第二层下巴的高度
    isLoadingContent: PropTypes.bool, // 除了header和stickyContent部分下面列表是否在加载中
    itemOfferLeft: PropTypes.number, // item相对列表容器的距离左边的坐标，不理解看源码吧,
    renderTopTitleHeader: PropTypes.any, // 要固定到头部的header
    waterfallListRenderEmpty: PropTypes.any, // 瀑布流自定义省却页
    renderEmptyHeight: PropTypes.number, // 为空的图的高度，默认是400
    hiddenNoMore: PropTypes.bool // 为空的图的高度，默认是400
  }

  constructor(props) {
    super(props)
    this.state = {
      pageIndex: props.iniPageIndex || 1,
      loadingType: 'int', // 'int' - 'loadding'
      data: [],
      loadingResultType: 'loading', // loading -
      scrollY: new Animated.Value(0),
      headHeight: -1,
      currentTagsIndex: 0,
      requestNetworkUrl: props.requestNetworkData || props.children[0].requestNetworkData,
      isRenderEmpty: false, // 元数据是否为空
      loadingFooterStatus: '向上滑动',
      isShowMoreRender: false, // 是否展示数据已经没有更多了
      loadingStatus: 'int' // 初始化展示骨架屏幕
    }
    this.childrenData = [] // 多个列表的数据缓冲
    this.childrenPageIndex = [this.props.iniPageIndex] // 多个list当前查看到的页数

    this.bIsRequestNetworkData = false;
  }

  componentDidMount() {
    const { initData, numGround, isShowOffset } = this.props
    this._isMounted = true
    if (initData) {
      const filterData = numGround > 1 ? this.filterWaterData(initData, numGround) : initData
      this.setState({
        data: filterData
      })
    }
    this.requestNetworkData()

    this._scrollView && this._scrollView.endRefresh()
    this._scrollView && this._scrollView.endLoading()

    if (isShowOffset) {
      this.loadingFooter = DeviceEventEmitter.addListener('loadingFooter', this.loadingFooterFun)
    }
  }

  loadingFooterFun = (e) => {
    this.setState({
      loadingFooterStatus: e
    })
  }

  componentWillUnmount() {
    this.loadingFooter && this.loadingFooter.remove()
    this._isMounted = false
  }

  componentWillReceiveProps(nextProps: Readonly<P>, nextContext: any) {
    if (nextProps.initData !== this.props.initData) {
      const filterData = this.props.numGround > 1 ? this.filterWaterData(nextProps.initData, this.props.numGround) : nextProps.initData
      this.setState({
        data: filterData
      })
    }
    if (nextProps.requestNetworkData !== this.props.requestNetworkData) {
      this.setState({
        requestNetworkUrl: nextProps.requestNetworkData,
      }, () => {
        this.initRequestNetworkData(true)
      })
    }
  }

  render() {
    const { type, isShowOffset, oneTimeLoad } = this.props
    const { isShowMoreRender } = this.state
    const loadProps = oneTimeLoad ? {} : {
      onRefresh: async () => {
        await this.initRequestNetworkData()
        this.props.onRefreshCallBackFunction && this.props.onRefreshCallBackFunction()
      },
      onLoading: this._onLoading,
    }
    const loadingFooterProps = isShowMoreRender ? { loadingFooter: LoadingFooter } : {
      loadingFooter: isShowOffset ? LoadingFooter : ChineseWithLastDateFooter
    }
    this.commonProps = {
      ...loadProps,
      style: StyleSheet.flatten([curStyles.wrap, this.props.wrapStyles]),
      onScroll: this.props.onScroll,
      refreshHeader: RefreshLogo,
      isShowNormalEmptyView: this.props.isShowNormalEmptyView,
      onNativeContentOffsetExtract: this.props.onNativeContentOffsetExtract,
      renderFooter: this.renderFooter,
      ...loadingFooterProps,
      scrollEnabled: this.props.scrollEnabled
    }
    if (type === 'largeList') {
      return this.LargeList()
    } else {
      return this.WaterfallList()
    }
  }

  LargeList = () => {
    const { data } = this.state
    const packData = [
      {
        items: data
      }
    ]

    const normalEmptyView = this.props.isShowNormalEmptyView ? {
      renderEmpty: this.normalEmptyView
    } : {}

    return (
      <LargeList
        {...this.commonProps}
        {...normalEmptyView}
        ref={ref => this._scrollView = ref}
        data={packData}
        renderSection={this.renderSection}
        heightForSection={this.heightForSection}
        heightForIndexPath={this.heightForIndexPath}
        renderIndexPath={this.renderIndexPath}
        renderHeader={this.props.renderHeader}
      />
    )
  }

  WaterfallList = () => {
    const { data } = this.state
    const { initItemHeight, stickContentShrinkHeight, isLoadingContent, itemOfferLeft } = this.props
    const renderTopTitle = this.props.renderTopTitleHeader ? {
      renderTopTitleHeader: this._renderTopTitleHeader
    } : {}
    return <WaterfallList
      {...this.commonProps}
      {...renderTopTitle}
      ref={ref => this._scrollView = ref}
      contentStyle={this.props.contentStyle || {}}
      data={data}
      renderItem={this._waterfallRenderItem}
      stickyContent={this._stickyContent}
      numColumns={this.props.numColumns}
      heightForItem={(item) => {
        return (item && item.height) || initItemHeight
      }}
      renderHeader={this._waterfallHeader}
      shrinkHeight={this.props.shrinkHeight}
      renderEmpty={this.normalEmptyView}
      onSizeChange={this.props.onSizeChange}
      stickContentShrinkHeight={stickContentShrinkHeight}
      isLoadingContent={isLoadingContent}
      itemOfferLeft={itemOfferLeft}
      renderEmptyHeight={this.props.renderEmptyHeight}
    // renderTopTitleHeader={this._renderTopTitleHeader}
    />
  }
  _renderTopTitleHeader = () => {
    const { renderTopTitleHeader } = this.props
    return <Animated.View
      style={{ zIndex: 10001, position: 'absolute', backgroundColor: 'white', width: '100%', opacity: 0 }}>
      {renderTopTitleHeader()}
    </Animated.View>
  }
  _waterfallHeader = () => {
    const { renderHeader } = this.props
    // if (!renderHeader) return <View />
    return <Animated.View style={{ zIndex: 1000 }}>
      {renderHeader && renderHeader()}
    </Animated.View>
  }

  _stickyContent = () => {
    const { stickyContent } = this.props
    return <Animated.View style={{ zIndex: 100 }}>
      {stickyContent()}
    </Animated.View>
  }

  _waterfallRenderItem = (data, index) => {
    const { renderItem, children, waterfallItemStyles } = this.props
    const { currentTagsIndex } = this.state
    if (children && children.length) {
      return <View style={StyleSheet.flatten([styles.line, styles.around, waterfallItemStyles])}>
        {children[currentTagsIndex]['renderItem'](data, index)}
      </View>
    }

    return <View
      style={StyleSheet.flatten([styles.line, styles.center, waterfallItemStyles])}>
      {renderItem(data, index)}
    </View>
  }

  renderFooter = () => {
    const { isShowOffset, renderFooter } = this.props
    const { isShowMoreRender } = this.state
    const loadingText = {
      'dragging': '上拉加载更多',
      'draggingEnough': '松开加载更多',
      'loading': '正在加载数据',
    }
    if (isShowOffset) {
      if (isShowMoreRender) {
        return <View style={[{ height: Display.w1(90 + 50) }, styles.middle]}>
          {this.renderNoMore()}
        </View>
      }
      return <View style={[{ height: Display.w1(90) }, styles.centerView, styles.line]}>
        {
          this.state.loadingFooterStatus === 'loading' && <ActivityIndicator size="small" color="#888888" />
        }
        <TextView style={{ marginLeft: 8 }}>
          {loadingText[this.state.loadingFooterStatus]}
        </TextView>
      </View>
    }
    return <View>
      {renderFooter()}
      {this.renderNoMore()}
    </View>
  }
  renderNoMore = () => {
    const { noMorerenderTextColor } = this.props

    ///console.warn('m'+this.state.isShowMoreRender)
    if (!this.state.isShowMoreRender) return null

    return (
      <View style={[styles.centerView]}>
        <TextView style={{ height: Display.w1(50), color: noMorerenderTextColor || global_mainColor.textBlack, lineHeight: Display.w1(35) }}>
          {this.state.isShowMoreRender && '------已经没有更多了------'}
        </TextView>
      </View>
    )
  }
  renderSection = () => {
    const { renderSection } = this.props
    if (!renderSection) return <View />
    return renderSection()
  }

  heightForSection = () => {
    const { heightForSection } = this.props
    return heightForSection
  }

  heightForIndexPath = (IndexPath) => {
    const { children, initItemHeight } = this.props
    const { data } = this.state

    if (children && children.length) {
      return data[IndexPath.row][0].height
    }
    return data[IndexPath.row].height || initItemHeight
  }
  renderIndexPath = (indexPath) => {
    const { numGround, children, renderIndexPath } = this.props
    const { isRenderEmpty } = this.state
    const item = this.state.data[indexPath.row]

    if (isRenderEmpty) {
      return this.normalEmptyView()
    }

    if (children && children.length) {
      return this.childrenItemIndexPath(item, renderIndexPath)
    } else {
      if (numGround > 1) {
        return this.WaterfallItemView(item)
      }
      return renderIndexPath({ item: item, index: indexPath.row })
    }
  }

  // 返回顶部，请谨慎使用
  // !初始化数据为空的时候，使用返回顶部会报错; 暂时不方便处理
  scrollToTop = () => {
    return this._scrollView && this._scrollView.scrollTo(
      {
        y: 0,
        x: 0,
      }
    )
  }
  // 自定义自己要滑动到的地方
  scrollTo = (x = 0, y = 0) => {
    return this._scrollView && this._scrollView.scrollTo(
      {
        y: y,
        x: x,
      }
    )
  }

  // 手动下拉刷新？
  scrollToOnRefresh = async () => {
    await this._scrollView && this._scrollView.scrollTo(
      {
        y: -105,
        x: 0,
      }
    )
    await this.requestNetworkData()
    this.scrollTo()
  }

  // 一行多列
  WaterfallItemView = (item, targetView) => {
    const { waterfallItemStyles } = this.props
    const itemView = [];
    item.forEach(element => {
      itemView.push(targetView(element))
    })
    return <View style={StyleSheet.flatten([styles.line, styles.around, waterfallItemStyles])}>
      {itemView}
    </View>
  }

  childrenItemIndexPath = (item) => {
    const { currentTagsIndex } = this.state
    const { children, numGround } = this.props

    if (numGround > 1) {
      return this.WaterfallItemView(item, children[currentTagsIndex]['renderIndexPath'])
    }

    return children[currentTagsIndex]['renderIndexPath'](item)
  }

  //  切换tag操作
  switchTags = (currentIndex) => {
    const { children } = this.props
    if (currentIndex === this.state.currentTagsIndex) return
    // this._isMounted = false
    this.setState({
      currentTagsIndex: currentIndex,
      requestNetworkUrl: children[currentIndex]['requestNetworkData'],
      data: [],
      loadingStatus: 'int',
      isShowMoreRender: false
    }, () => {
      this.callback(currentIndex)
    })
  }
  callback = (currentIndex) => {
    if (this.childrenData[currentIndex]) {
      this.setState({
        data: this.childrenData[currentIndex],
        loadingStatus: 'content'
      })
      this.props.callbackRequestNetworkVoid && this.props.callbackRequestNetworkVoid()
    } else {
      // this._isMounted = true // 切换tag的时候，要把上一个tag没有获取到内容的接口给屏蔽掉
      this.initRequestNetworkData()
    }
  }

  // 将一维数组转化为二维数组
  filterWaterData = (array, subGroupLength) => {
    let index = 0;
    let newArray = [];
    while (index < array.length) {
      newArray.push(array.slice(index, index += subGroupLength));
    }
    return newArray;
  }

  // 列表为空 且需要展示头部内容
  normalEmptyView = () => {
    const { loadingStatus, currentTagsIndex } = this.state
    if (this.props.waterfallListRenderEmpty) {
      return this.props.waterfallListRenderEmpty()
    }
    if (loadingStatus !== 'content') {
      if (!this.props.skeletons) {
        return <DefaultSkeleton />
      } else {
        return this.props.skeletons[currentTagsIndex]() || <DefaultSkeleton />
      }
    }
    return <NomalEmpty />
  }

  // 是否正在请求数据
  getIsRequestNetworkData = () => {
    return this.bIsRequestNetworkData;
  }

  // 当前下拉的api: api有可能不一样
  requestNetworkData = async () => {
    try {
      const { pageIndex, loadingType, requestNetworkUrl, data, currentTagsIndex, isShowMoreRender } = this.state
      const { numGround, pageLimit } = this.props
      if (isShowMoreRender && this._isMounted && !this.props.hiddenNoMore) {
        this.setState({
          data: data
        })
        return
      }
      this.bIsRequestNetworkData = true
      const _result = await requestNetworkUrl(pageIndex)

      this.bIsRequestNetworkData = false
      if (!this._isMounted) {
        throw '组件已经卸载了'
      }

      const filterData = numGround > 1 ? this.filterWaterData(_result, numGround) : _result
      let packData = loadingType === 'int' ? filterData : [...data, ...filterData]

      this.childrenData[currentTagsIndex] = packData // 缓冲当前接口的数据

      const isShowMoreRenderJudge = pageIndex > 1 && _result && _result.length < pageLimit && packData.length
      const isRenderEmpty = loadingType === 'int' && numGround === 1 && !_result.length

      this.setState({
        data: packData || [],
        loadingStatus: 'content',
        isShowMoreRender: isShowMoreRenderJudge,
        isRenderEmpty: isRenderEmpty
      })

    } catch (error) {
      console.warn('错误', error)
    } finally {
      this._scrollView && this._scrollView.endRefresh()
      this._scrollView && this._scrollView.endLoading()
      this.props.callbackRequestNetworkVoid && this.props.callbackRequestNetworkVoid()
      return Promise.resolve();
    }
  }

  // 初始化接口数据
  initRequestNetworkData = (isEmptyData) => {
    const { currentTagsIndex } = this.state
    const { children } = this.props

    let tempIndex = this.props.iniPageIndex
    if (children && children.length) {
      this.childrenPageIndex[currentTagsIndex] = this.props.iniPageIndex
    }

    if (isEmptyData) {
      this.setState({
        data: []
      })
    }

    this.setState({
      pageIndex: tempIndex,
      loadingType: 'int',
      isShowMoreRender: false
    }, () => {
      this.requestNetworkData()
    })
    return new Promise(resolve => {
      resolve(true)
    })
  }
  // 结束下拉刷新的动画
  endRefresh = () => {
    this._scrollView && this._scrollView.endRefresh()
  }

  // 加载更多
  _onLoading = () => {
    const { pageIndex, currentTagsIndex } = this.state
    const { children, isLoadingContent } = this.props
    if (isLoadingContent) return
    let tempIndex = pageIndex * 1 + 1

    if (children && children.length) {
      tempIndex = this.childrenPageIndex[currentTagsIndex] * 1 + 1
    }

    this.setState({
      pageIndex: tempIndex,
      loadingType: 'loading',
    }, () => {
      this.childrenPageIndex[currentTagsIndex] = this.childrenPageIndex[currentTagsIndex] * 1 + 1
      this.requestNetworkData()
    })
  }

  // 获取当前列表的data值
  getData = () => {
    return this.state.data
  }
  // 直接修改当前data值
  setData = data => {
    const tempData = _.cloneDeep(data)
    this.setState({
      data: tempData
    })
  }
}

const curStyles = StyleSheet.create({

  wrap: {
    backgroundColor: global_mainColor.backgroundColor
  }
})
