/**
 @activeName: 优化
 @description: 针对有些接口返回的结构中没有count的情况
 @author: 吴雨村
 @time: 2020-09-22 11:04:52
 **/
import PropTypes from "prop-types";
import React, { Component } from "react";
import {
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { LargeList, WaterfallList } from "react-native-largelist-v3";
import {
  ChineseNormalFooter,
  ChineseWithLastDateHeader,
} from "react-native-spring-scrollview/Customize";
import ScrollView from "../../component/scrollview";
import Display from "../../core/Display";
import comStyles from "../../core/styles";
import NomalEmpty from "../../empty/NomalEmpty";
import MyHeader from "./Refresh";

export default class CLargeList extends Component {
  constructor(props) {
    super(props);
  }

  static defaultProps = {
    data: [],
    renderHeader: () => {
      return <View style={{ height: Display.w1(10) }} />;
    },
    renderFooter: null,
    allLoaded: false,
    onRefresh: null,
    numColumns: 1,
    itemHeight: 0,
    refs: null,
    onTouchEnd: null,
    onMomentumScrollEnd: null,
    isAllLoaded: null,
  };
  static props = {
    data: PropTypes.array, // * 列表元数据
    renderItem: PropTypes.any, // * 列表子元素
    onLoading: PropTypes.func, // * 上拉加载
    allLoaded: PropTypes.bool, // * 上拉加载状态 是否所有都被加载完了
    refs: PropTypes.func, // 抛出节点控制权
    itemHeight: PropTypes.num, // 如果list中没有返回高度，就需要使用这个来进行返回
    renderHeader: PropTypes.any, // 头部可选组件
    renderFooter: PropTypes.func, // 尾部可选组件
    onRefresh: PropTypes.func, // 下拉刷新回调
    numColumns: PropTypes.num, // 要多少列
    nomalEmptyView: PropTypes.any, // 数据为空时的占位图
    onTouchEnd: PropTypes.any,
    onMomentumScrollEnd: PropTypes.any,
    isAllLoaded: PropTypes.bool, // 手动控制是否已经加载完毕了
  };

  render() {
    const { type } = this.props;
    if (type === "LargList") {
      return <View style={styles.container}>{this.LargeListView()}</View>;
    } else if (type === "Waterfall") {
      return <View style={styles.container}>{this.WaterfallListView()}</View>;
    }
  }

  LargeListView = () => {
    const {
      data,
      renderItem,
      renderHeader,
      renderFooter,
      onLoading,
      itemHeight,
    } = this.props;
    const packData = [];
    for (let section = 0; section < 1; ++section) {
      const sContent = { items: data };
      packData.push(sContent);
      return (
        <LargeList
          style={styles.container}
          data={packData}
          // heightForSection={() => 50}
          // renderSection={this._renderSection}
          heightForIndexPath={() => (itemHeight ? itemHeight : Display.w1(290))}
          renderIndexPath={renderItem}
          renderHeader={renderHeader}
          renderFooter={renderFooter}
          onLoading={onLoading}
          loadingFooter={ChineseWithLastDateHeader}
        />
      );
    }
  };
  /*
   * @isShowGetMoreIng => 是否展示加载更多
   * **/
  WaterfallListView = () => {
    const {
      data = [],
      isShowGetMoreIng,
      renderItem,
      renderHeader,
      itemHeight,
      onRefresh,
      refs,
      numColumns,
      nomalEmptyView,
      count,
      onTouchEnd,
      onMomentumScrollEnd,
      isShowDefaultFooterView,
      isAllLoaded,
      isRefreshing,
    } = this.props;
    let isEmpty = data && data.length === 0 && true;
    let NomalEmptyView = nomalEmptyView || (
      <NomalEmpty noticeString={"努力加载完成，但列表空空如也"} />
    );
    let allLoaded =
      isAllLoaded ||
      (count && data.length === count) ||
      data.length > count ||
      false;
    this._scrollView && this._scrollView.endLoading();
    this._scrollView && this._scrollView.endRefresh();
    if (!isEmpty) {
      return (
        <WaterfallList
          style={styles.container}
          ref={(ref) => {
            return (refs && refs(ref)) || (this._scrollView = ref);
          }}
          data={data}
          onScroll={this._onScroll.bind(this)}
          numColumns={numColumns}
          heightForItem={(item, index) => {
            return item.height || itemHeight;
          }}
          renderItem={renderItem}
          renderHeader={renderHeader}
          onLoading={isEmpty || isShowGetMoreIng ? null : this.onLoading}
          onRefresh={onRefresh}
          allLoaded={allLoaded}
          onTouchEnd={onTouchEnd}
          onMomentumScrollEnd={onMomentumScrollEnd}
          refreshHeader={MyHeader}
          loadingFooter={ChineseNormalFooter}
          groupCount={10}
          viewabilityConfig={this.props.viewabilityConfig}
          onViewableItemsChanged={this.props.onViewableItemsChanged}
          renderFooter={() => {
            return (
              <TouchableOpacity
                style={[comStyles.centerView, styles.container]}
              >
                {isShowDefaultFooterView && this.defaultFooterView()}
              </TouchableOpacity>
            );
          }}
        />
      );
    } else {
      return (
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
          }
        >
          {renderHeader()}
          <View style={[comStyles.centerView, styles.container]}>
            {NomalEmptyView}
          </View>
        </ScrollView>
      );
    }
  };
  defaultFooterView = () => {
    return <View style={{ height: Display.w1(44) }}></View>;
  };
  // 2. 加载更多
  onLoading = () => {
    const { onLoading } = this.props;
    onLoading();
  };

  // 3. 备用 - 加载更多
  _onScroll(event) {
    this.props.onScroll && this.props.onScroll(event);
  }

  // 4. 跳转到顶部 - 可以回调
  scrollToEnd = () => {
    return this.scrollView.scrollTo({
      y: 0,
      x: 0,
    });
  };
  /*
   * 5. 跳转到底部
   *   @params=> contentHeight: 整个container的总高度
   * */
  scrollToStart = (contentHeight) => {
    return this.scrollView.scrollTo({
      y: contentHeight,
      x: 0,
    });
  };
  // 6. 结束刷新
  endRefresh = () => {
    this._scrollView && this._scrollView.endRefresh();
  };
  // 7. 结束上拉加载，数据已经加载完全了
  endEndReached = () => {
    // 暂时不需要
  };
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
