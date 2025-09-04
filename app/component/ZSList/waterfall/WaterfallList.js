/*
 *
 * Created by Stone
 * author: 吴雨村
 * Date: 2021/8/20
 *
 */

import React from "react";
import type { LargeListPropType, Offset, Size, WaterfallListType } from "./Types";
import { SpringScrollView } from "react-native-spring-scrollview";
import { Animated, Dimensions, StyleSheet, ScrollView } from "react-native";
import { styles } from "./styles";
import { idx } from "./idx";
import { WaterfallItem } from "./WaterfallItem";

const screenLayout = Dimensions.get("window");
const screenHeight = Math.max(screenLayout.width, screenLayout.height);

export class WaterfallList extends React.PureComponent<WaterfallListType> {
  _size: Size;
  _titleHeaderLayout;
  _headerLayout;
  _stickyLayout;
  _footerLayout;
  _orgTitleHeaderLayout;
  _orgOnHeaderLayout;
  _orgOnStickyLayout;
  _orgOnFooterLayout;
  _contentOffsetY = 0;
  _nativeOffset;
  _offset: Animated.Value;
  _itemRefs: [];
  _shouldUpdateContent = true;
  _scrollView = React.createRef();

  constructor(props) {
    super(props);
    this.obtainOffset();
  }

  UNSAFE_componentWillReceiveProps(props: LargeListPropType) {
    if (
      props.onNativeContentOffsetExtract &&
      this.props.onNativeContentOffsetExtract !== props.onNativeContentOffsetExtract
    ) {
      this.obtainOffset();
    }
  }

  obtainOffset() {
    this._nativeOffset = {
      x: new Animated.Value(0),
      y: new Animated.Value(0),
      ...this.props.onNativeContentOffsetExtract
    };
    this._offset = this._nativeOffset.y;
  }

  _renderEmptyHeight = () => {
    const { data } = this.props
    if (data.length === 0) return this.props.renderEmptyHeight || 400
    return 0
  }

  render() {
    let { numColumns, heightForItem, data, preferColumnWidth } = this.props;

    // if (this.props.renderEmpty && (data.length === 0)) return this._renderEmpty();
    // if (data.length === 0) return null

    const columnSummaries = [];
    let sumHeight = null;
    if (this._shouldRenderContent()) {
      this._itemRefs = [];
      sumHeight = idx(() =>
        this._headerLayout.height, 0) + this._renderEmptyHeight()
        + idx(() => this._stickyLayout.height, 0)
        + idx(() => this._titleHeaderLayout.height, 0);
      if (!numColumns) numColumns = Math.floor(this._size.width / preferColumnWidth);
      for (let i = 0; i < numColumns; ++i) {
        columnSummaries.push({
          sumHeight: 0,
          indexes: [],
          tops: [],
          heights: [],
          cells: [],
          inputs: [],
          outputs: [],
          itemIndexes: [],
          inputItemIndexes: []
        });
      }
      data.forEach((item, index) => {
        const height = heightForItem(item, index);
        let minHeight = Number.MAX_SAFE_INTEGER;
        let minHeightIndex = 0;
        columnSummaries.forEach((summary, idx) => {
          if (minHeight > summary.sumHeight) {
            minHeight = summary.sumHeight;
            minHeightIndex = idx;
          }
        });
        const lastHeight = idx(
          () => columnSummaries[minHeightIndex].heights[columnSummaries[minHeightIndex].heights.length - 1],
          0
        );
        columnSummaries[minHeightIndex].sumHeight += height;
        columnSummaries[minHeightIndex].heights.push(height);
        columnSummaries[minHeightIndex].indexes.push(index);
        const lastTop = idx(
          () => columnSummaries[minHeightIndex].tops[columnSummaries[minHeightIndex].tops.length - 1],
          idx(() =>
            this._headerLayout.height, 0)
          + this._renderEmptyHeight()
          + idx(() => this._stickyLayout.height, 0)
          + idx(() => this._titleHeaderLayout.height, 0)
        );
        columnSummaries[minHeightIndex].tops.push(lastTop + lastHeight);
      });
      let maxHeight = Number.MIN_SAFE_INTEGER;
      columnSummaries.forEach(summary => {
        if (maxHeight < summary.sumHeight) {
          maxHeight = summary.sumHeight;
        }
        const viewport = [];
        summary.tops.forEach((top, index) => {
          const first = viewport[0];
          if (first !== undefined && top + summary.heights[index] - first > screenHeight) {
            viewport.splice(0, 1);
          }
          viewport.push(top);
          while (summary.cells.length < viewport.length + 2) summary.cells.push(summary.cells.length);
        });
      });
      sumHeight += maxHeight;
      sumHeight += idx(() => this._footerLayout.height, 0);
      if (sumHeight <= this._size.height) sumHeight = this._size.height + StyleSheet.hairlineWidth;
      columnSummaries.forEach(summary => {
        summary.indexes.forEach((itemIndex, index) => {
          const cellIndex = index % summary.cells.length;
          if (!summary.inputs[cellIndex]) {
            summary.inputs[cellIndex] = [Number.MIN_SAFE_INTEGER];
            summary.inputItemIndexes[cellIndex] = [itemIndex];
          }
          if (!summary.outputs[cellIndex]) summary.outputs[cellIndex] = [idx(() => summary.tops[index], 0)];
          if (!summary.itemIndexes[cellIndex]) summary.itemIndexes[cellIndex] = [];
          summary.inputs[cellIndex].push(
            summary.tops[index] - this._size.height,
            summary.tops[index] - this._size.height + 0.1
          );
          summary.inputItemIndexes[cellIndex].push(itemIndex, itemIndex);
          summary.outputs[cellIndex].push(summary.outputs[cellIndex][summary.outputs[cellIndex].length - 1]);
          summary.outputs[cellIndex].push(
            idx(() => summary.tops[index], summary.outputs[cellIndex][summary.outputs[cellIndex].length - 1])
          );
          summary.itemIndexes[cellIndex].push(itemIndex);
        });
        summary.inputs.forEach((inputs, index) => {
          inputs.push(Number.MAX_SAFE_INTEGER);
          summary.inputItemIndexes[index].push(
            summary.inputItemIndexes[index][summary.inputItemIndexes[index].length - 1]
          );
        });
        summary.outputs.forEach(outputs => outputs.push(outputs[outputs.length - 1]));
      });
      columnSummaries.forEach(summary => {
        const itemRefs = [];
        summary.itemIndexes.forEach(() => {
          itemRefs.push(React.createRef());
        });
        this._itemRefs.push(itemRefs);
      });
    }

    return (
      <SpringScrollView
        {...this.props}
        contentStyle={[{ height: sumHeight }, this.props.contentStyle]}
        ref={this._scrollView}
        onScroll={this._onScroll}
        onNativeContentOffsetExtract={this._nativeOffset}
        onSizeChange={this._onSizeChange}
      >
        {this._renderTopTitleHeader()}
        {this._renderHeader()}
        {this._stickyContent()}
        {columnSummaries.map((summary, index) =>
          summary.itemIndexes.map((itemIndex, cellIndex) =>
            <WaterfallItem
              {...this.props}
              key={summary.inputItemIndexes[cellIndex][0]}
              ref={this._itemRefs[index][cellIndex]}
              offset={this._contentOffsetY}
              itemIndexes={summary.inputItemIndexes[cellIndex]}
              input={summary.inputs[cellIndex]}
              output={summary.outputs[cellIndex]}
              style={StyleSheet.flatten([
                styles.leftTop,
                {
                  width: (this._size.width + idx(() => this.props.itemOfferLeft, 0)) / numColumns,
                  transform: [
                    {
                      translateY: this._offset.interpolate({
                        inputRange: summary.inputs[cellIndex],
                        outputRange: summary.outputs[cellIndex]
                      })
                    },
                    { translateX: (this._size.width - idx(() => this.props.itemOfferLeft, 0)) / numColumns * index }
                  ]
                }
              ])}
            />
          )
        )}
        {
          this.props.renderEmpty && (data.length === 0) && this.props.renderEmpty()
        }
        {this._renderFooter()}
      </SpringScrollView>
    );
  }

  _renderTopTitleHeader() {
    const { renderTopTitleHeader } = this.props;
    if (!renderTopTitleHeader) return null;
    const translateY = this._nativeOffset.y.interpolate({
      inputRange: [-1, 0, 0, 1],
      outputRange: [0, 0, 0, 1]
    });

    const fadeInOpacity = translateY.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 1]
    });

    const titleHeader = React.Children.only(renderTopTitleHeader())
    this._orgTitleHeaderLayout = titleHeader.onLayout

    return React.cloneElement(titleHeader, {
      style: StyleSheet.flatten([titleHeader.props.style,
      {
        transform: [{ translateY }],
      }
      ]),
      onLayout: this._onOrgTitleHeaderLayout
    })
  }

  _renderHeader() {
    const { renderHeader, shrinkHeight } = this.props;
    if (!renderHeader) return null;

    const curShrinkHeight = idx(() => shrinkHeight, 0)
    const translateY = this._nativeOffset.y.interpolate({
      inputRange: [-1, 0, curShrinkHeight, curShrinkHeight + 1],
      outputRange: [0, 0, 0, 1]
    })

    const header = React.Children.only(renderHeader()); // 判断是否只有一个子节点，是的返回就返回
    this._orgOnHeaderLayout = header.onLayout;

    return React.cloneElement(header, {
      style: StyleSheet.flatten([header.props.style, { transform: [{ translateY }] }]),
      onLayout: this._onHeaderLayout
    });
  }

  _stickyContent() {
    const { stickyContent, shrinkHeight, stickContentShrinkHeight } = this.props
    if (!stickyContent) return null

    const curShrinkHeight = idx(() => shrinkHeight + idx(() => stickContentShrinkHeight, 0), 0)
    const translateY = this._nativeOffset.y.interpolate({
      inputRange: [-1, 0, curShrinkHeight, curShrinkHeight + 1],
      outputRange: [0, 0, 0, 1]
    })

    const sticky = React.Children.only(stickyContent())
    this._orgOnStickyLayout = sticky.onLayout

    return React.cloneElement(sticky, {
      style: StyleSheet.flatten([sticky.props.style, { transform: [{ translateY }] }]),
      onLayout: this._onStickyLayout
    })

  }

  _renderFooter() {
    const { renderFooter } = this.props;
    if (!renderFooter) return null;
    const transform = {
      transform: [{ translateY: this._shouldRenderContent() ? 0 : 10000 }]
    };
    const footer = React.Children.only(renderFooter());
    this._orgOnFooterLayout = footer.onLayout;
    return React.cloneElement(footer, {
      style: StyleSheet.flatten([styles.footer, footer.props.style, transform]),
      onLayout: this._onFooterLayout
    });
  }

  _shouldRenderContent() {
    const { renderTopTitleHeader, renderHeader, stickyContent, renderFooter } = this.props;
    return this._size
      && (!renderTopTitleHeader || this._titleHeaderLayout)
      && (!renderHeader || this._headerLayout)
      && (!renderFooter || this._footerLayout)
      && (!stickyContent || this._stickyLayout)
  }

  _onSizeChange = size => {
    this._size = size;
    this.props.onSizeChange && this.props.onSizeChange(size)
    if (this._shouldRenderContent()) this.forceUpdate();
  };

  _onOrgTitleHeaderLayout = e => {
    if (this._titleHeaderLayout && this._titleHeaderLayout.height === e.nativeEvent.layout.height) return;
    this._titleHeaderLayout = e.nativeEvent.layout;
    this._orgTitleHeaderLayout && this._orgTitleHeaderLayout(e);
    if (this._shouldRenderContent()) this.forceUpdate();
  }

  _onHeaderLayout = e => {
    if (this._headerLayout && this._headerLayout.height === e.nativeEvent.layout.height) return;
    this._headerLayout = e.nativeEvent.layout;
    this._orgOnHeaderLayout && this._orgOnHeaderLayout(e);
    if (this._shouldRenderContent()) this.forceUpdate();
  };

  _onStickyLayout = e => {
    if (this._stickyLayout && this._stickyLayout.height === e.nativeEvent.layout.height) return
    this._stickyLayout = e.nativeEvent.layout
    this._orgOnStickyLayout && this._orgOnStickyLayout(e)
    if (this._shouldRenderContent()) this.forceUpdate();
  }

  _onFooterLayout = e => {
    if (this._footerLayout && this._footerLayout.height === e.nativeEvent.layout.height) return;
    this._footerLayout = e.nativeEvent.layout;
    this._orgOnFooterLayout && this._orgOnFooterLayout(e);
    if (this._shouldRenderContent()) this.forceUpdate();
  };

  _onScroll = e => {
    this._contentOffsetY = e.nativeEvent.contentOffset.y;
    const now = new Date().getTime();
    if (this._lastTick - now > 30) {
      this._lastTick = now;
      return;
    }
    this._lastTick = now;
    this._shouldUpdateContent &&
      this._itemRefs && this._itemRefs.forEach(column =>
        column.forEach(itemRef => idx(() => itemRef.current && itemRef.current.updateOffset(this._contentOffsetY)))
      );
    this._shouldUpdateContent && this.props.onScroll && this.props.onScroll(e);
  };

  scrollTo(offset: Offset, animated: boolean = true): Promise<void> {
    if (!this._scrollView.current) return Promise.reject("WaterfallList has not been initialized yet!");
    this._shouldUpdateContent = false;

    this._itemRefs && this._itemRefs.forEach(column => column.forEach(itemRef => idx(itemRef.current.updateOffset(offset.y))));
    return this._scrollView.current.scrollTo(offset, animated).then(() => {
      this._shouldUpdateContent = true;
      return Promise.resolve();
    });
    // ! 不记得位和要加上这两个限制条件了
    if (!this.props.renderEmpty || (this.props.data.length !== 0)) {
      this._itemRefs && this._itemRefs.forEach(column => column.forEach(itemRef => idx(itemRef.current.updateOffset(offset.y))));
      return this._scrollView.current.scrollTo(offset, animated).then(() => {
        this._shouldUpdateContent = true;
        return Promise.resolve();
      });
    }
  }

  endRefresh() {
    idx(() => this._scrollView.current.endRefresh());
  }

  endLoading() {
    idx(() => this._scrollView.current.endLoading());
  }
}
