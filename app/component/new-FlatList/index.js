import React, { PureComponent } from 'react'
import { View, StyleSheet, FlatList, ActivityIndicator } from 'react-native'
import PropTypes from 'prop-types'

import NomalEmpty from "../../empty/NomalEmpty"
import TextView from '../TextView'

import util from '../../core/util'
import Display from '../../core/Display'
import EmptyConstant from "../../empty/EmptyConstant";


export const FlatListState = {
    IDLE: 0,
    LoadMore: 1,
    Refreshing: 2
}

export default class NewFlatList extends PureComponent {

    static propTypes = {
        refreshing: PropTypes.oneOfType([PropTypes.bool, PropTypes.number]),
    }

    constructor(props) {
        super(props)
    }

    // props: {
    //     pageSize,
    //     data,
    //     refreshing,
    //     onEndReached,
    //     onRefresh,
    //     ListEmptyComponent,
    //     ItemSeparatorComponent,
    //     ListHeaderComponent,
    //     defalutItemSeparatorComponent
    // }

    state = {
        listHeight: 0
    }

    render() {
        const { 
            ListEmptyComponent, ItemSeparatorComponent, onEndReachedThreshold, ListHeaderComponent, renderItem, ListEmptyComponentStyles = {},
            defalutItemSeparatorComponent
        } = this.props

        let refreshing = false
        let emptyContent = null
        let separatorComponent = null

        if (ListEmptyComponent) {
            emptyContent = React.isValidElement(ListEmptyComponent) ? ListEmptyComponent : <ListEmptyComponent />
        } else {
            emptyContent = <NomalEmpty emptyType={EmptyConstant.EMPTY_CLERK}></NomalEmpty>
        }

        if (ItemSeparatorComponent) {
            separatorComponent = React.isValidElement(ItemSeparatorComponent) ? ItemSeparatorComponent :
                <ItemSeparatorComponent />
        } else if (defalutItemSeparatorComponent) {
            separatorComponent = <View style={{ height: Display.w1(16) }} />
        }

        if (typeof this.props.refreshing === "number") {
            if (this.props.refreshing === FlatListState.Refreshing) {
                refreshing = true
            }
        } else if (typeof this.props.refreshing === "boolean") {
            refreshing = this.props.refreshing
        } else if (typeof this.props.refreshing !== "undefined") {
            refreshing = false
        }
        return <FlatList
            {...this.props}
            ref={scrollView => { this.props.FlatRef && this.props.FlatRef(scrollView)}}
            onLayout={(e) => {
                let height = e.nativeEvent.layout.height;
                if (this.state.listHeight < height) {
                    this.setState({ listHeight: height })
                }
            }}
            renderItem={({item, index}) => renderItem({item: item, index: index})}
            ListHeaderComponent={ListHeaderComponent || null}
            ListFooterComponent={this.renderFooter}
            onRefresh={this.onRefresh}
            onEndReached={this.onEndReached}
            refreshing={refreshing}
            onEndReachedThreshold={onEndReachedThreshold || 0.5}
            ItemSeparatorComponent={() => separatorComponent}
            keyExtractor={this.props.keyExtractor || this._keyExtractor}
            ListEmptyComponent={() => <View
                style={[{
                    height: this.state.listHeight,
                    width: '100%',
                    alignItems: 'center',
                    justifyContent: 'center'
                }, ListEmptyComponentStyles]}>{emptyContent}</View>
            }
        />
    }

    _keyExtractor = (item, index) => {
        return "live" + index;
    }

    onRefresh = () => {
        // console.log("FlatList: onRefresh")
        const { refreshing, onRefresh } = this.props
        this.setState({
            isNoMore : false
        })
        if ((typeof refreshing === "boolean" && !refreshing) 
            || typeof refreshing === "number" && refreshing !== FlatListState.LoadMore &&
            refreshing !== FlatListState.Refreshing
        ) {
            onRefresh && onRefresh()
        }
    }

    onEndReached = () => {
        // console.log("FlatList: onEndReached")
        const { pageSize, data, refreshing, onEndReached } = this.props
        try {
            if (typeof refreshing === "boolean" || data.length == 0) {
                return
            }
            if (!pageSize && typeof pageSize !== 'number') {
                console.warn("pageSize must be set");
                return
            }
            // 当前data和pageSize余数不等于0的时候，就代表你的数据已经到头了
            if (data.length % pageSize !== 0 && pageSize !== 0) {
                // console.warn(data.length % pageSize)
                this.setState({
                    isNoMore : true
                })
                return
            }
            if (refreshing === FlatListState.IDLE) {
                onEndReached && onEndReached()
            }
        } catch (e) {
            console.warn(e)
        }
    }

    renderFooter = () => {
        const { refreshing, offserBottom, isShowFooterInNoMore = true  } = this.props
        const {isNoMore} = this.state
        const otherStyels = offserBottom? {paddingBottom: offserBottom}: {}

        let footer =  <View style={[styles.footerStyle, otherStyels]}></View>
        
        if (typeof refreshing !== "boolean" && refreshing === FlatListState.LoadMore) {
            footer = (
                <View style={[styles.footerStyle, otherStyels]}>
                    <ActivityIndicator size="small" color="#888888" />
                    {/* <TextView style={styles.footerText} fontSize={14}>
                        数据加载中…
                    </TextView> */}
                </View>
            )
        } 
  
        else if (isNoMore && isShowFooterInNoMore) {
            footer = (
                <View style={[styles.footerStyle, otherStyels]}>
                    <TextView style={{ color: '#A0A0A0'}}> ———— 已经到底了 ———— </TextView>
                </View>
            )
        }

        return footer
    }
}
const styles = StyleSheet.create({
    footerStyle: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 10,
        height: 44,
    },
    footerText: {
        fontSize: util.displayFontSizeLock(14),
        color: '#555555',
        marginLeft: 7
    },
    emptyText: {
        fontSize: util.displayFontSizeLock(17),
        color: '#666666'
    }
})