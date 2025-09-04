import React, {Component} from 'react'
import {View, Text, StyleSheet, RefreshControl, FlatList, TouchableOpacity, ActivityIndicator} from 'react-native'
import Display from '../../core/Display'
import NomalEmpty from "../../empty/NomalEmpty"
import comStyles from "../../core/styles";
import TextView from '../TextView';


export default class LargetFlatList extends Component {
    _keyExtractor = (item, index) => item.id + 'index' + index + index;

    constructor(props) {
        super(props)
    }

    render() {
        const {
            data = [],
            isRefreshing = false,
            itemView,
            clientOnRefresh,
            getMoreClientList,
            isShowEmpty = false,
            numColumns = 1,
            ListHeaderComponent = this.paddingTopView,
            // ListHeaderComponent
            viewabilityConfig,
            keyExtractor
        } = this.props
        return (
            <View style={[styles.container]}>
                <FlatList
                    data={data}
                    renderItem={({item, key}) => itemView(item, key)}
                    numColumns={numColumns}
                    keyExtractor={keyExtractor || this._keyExtractor}
                    // showsVerticalScrollIndicator={false}
                    ListHeaderComponent={ListHeaderComponent}
                    ListFooterComponent={this.moreClientView.bind(this)}
                    removeClippedSubviews={true}
                    initialNumToRender={20}
                    // onEndReachedThreshold={0.5}
                    onEndReached={getMoreClientList.bind(this)}
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefreshing}
                            onRefresh={clientOnRefresh.bind(this)}
                        />
                    }
                    scrollEventThrottle={50}
                    windowSize={300}
                    
                    ListEmptyComponent={
                        <TouchableOpacity style={[comStyles.centerView]}>
                            {
                                isShowEmpty ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/> : null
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
        const {isSuccessGetMore = false, gapBottomDistance = Display.w1(0)} = this.props
        return (
            <View>
                {
                    this.props.data.length === 0 ? null :
                        <View style={{paddingBottom: gapBottomDistance}}>
                            {
                                isSuccessGetMore?
                                    <TextView style={styles.moreBox}>
                                        ———— 已经到底了 ————
                                    </TextView>
                                    :
                                    <View style={{
                                        flexDirection: "row",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}>
                                        <ActivityIndicator color={"gray"}/>
                                        <TextView style={{marginLeft: 5}}>
                                            正在加载中.....
                                        </TextView>
                                    </View>

                            }
                        </View>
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
        paddingTop: Display.w1(16)
    }
})
