import React, { Component } from 'react'
import { View, Text, StyleSheet, RefreshControl, FlatList, TouchableOpacity } from 'react-native'
import Display from '../../../core/Display'
import PropTypes from 'prop-types';
import NomalEmpty from "../../../empty/NomalEmpty"
import comStyles from "../../../core/styles";


export default class FlatListPage extends Component {
    _keyExtractor = (item, index) => item.id + 'index' + index + index;
    constructor(props) {
        super(props)
    }

    render() {
        const {
            data = [],
            itemView,
            onRefresh,
            getMore,
            isRefreshing = false,
            isShowEmpty = false,
            numColumns = 1,
            ListHeaderComponent = this.paddingTopView
        } = this.props
        return (
            <View style={[styles.container]}>
                <FlatList
                    data={data}
                    renderItem={({ item, key }) => itemView(item, key)}
                    numColumns={numColumns}
                    keyExtractor={this._keyExtractor}
                    showsVerticalScrollIndicator={false}
                    removeClippedSubviews={true}
                    onEndReachedThreshold={0.5}
                    onEndReached={getMore.bind(this)}
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefreshing}
                            onRefresh={onRefresh.bind(this)}
                        />
                    }
                    ListHeaderComponent={ListHeaderComponent}
                    ListFooterComponent={this.moreClientView.bind(this)}
                    scrollEventThrottle={50}
                    ListEmptyComponent={
                        <TouchableOpacity style={[comStyles.centerView]}>
                            {
                                isShowEmpty ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'} /> : null
                            }
                        </TouchableOpacity>
                    }
                />
            </View>
        )
    }
    paddingTopView = () => {
        return (
            <View style={styles.paddingTopBox}>
            </View>
        )

    }
    moreClientView = () => {
        const { isSuccessGetMore = false } = this.props
        return (
            <View>
                {
                    this.props.data.length === 0 ? null :
                        <Text style={styles.moreBox}>
                            {isSuccessGetMore ? '———— 没有更多的数据 ————' : '正在加载中.....'}
                        </Text>
                }

            </View>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    moreBox: {
        textAlign: 'center', margin: Display.w1(16),
        color: '#A0A0A0'
    },
    paddingTopBox: {
        paddingTop: Display.w1(10)
    }
})
