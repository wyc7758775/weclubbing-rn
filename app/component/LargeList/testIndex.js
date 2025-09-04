import React, {forwardRef, useRef, useImperativeHandle} from 'react'
import {LargeList, RefreshHeader, SpinKit} from '../../../../modules'
import {View, StyleSheet} from 'react-native'
import {LoadingFooter} from 'react-native-spring-scrollview'


const __Refresh = ((refreshStyle) => {
    let refreshInstance = null
    return () => {
        if (refreshInstance === null) {
            refreshInstance = class extends RefreshHeader {
                render() {
                    const {size = 20, type = "Circle", color = "red"} = refreshStyle || {}
                    return (
                        <View style={{justifyContent: 'center', alignItems: 'center'}}>
                            <SpinKit isVisible={true} size={size} type={type} color={color}/>
                        </View>
                    )
                }
            }
        }
        return refreshInstance
    }
})()


const __EndReached = ((endReachedStyle) => {
    let endReachedInstance = null
    return () => {
        if (endReachedInstance === null) {
            endReachedInstance = class extends LoadingFooter {
                render() {
                    const {size = 20, type = "Circle", color = "red"} = endReachedStyle || {}
                    return (
                        <View style={{justifyContent: 'center', alignItems: 'center'}}>
                            <SpinKit isVisible={true} size={size} type={type} color={color}/>
                        </View>
                    )
                }
            }
        }
        return endReachedInstance
    }
})()

const getData = (data, sections) => {
    if (!data) data = []
    else if (!sections) sections = []

    if (!Array.isArray(data)) throw new Error("你传入的并不是数组，而是：", typeof data)

    if (data) {
        return [{items: data}]
    } else {
        return sections || []
    }
}
const RenderItem = (section, index, data, renderItem, itemStyle, itemHeight) => {
    return (<View style={StyleSheet.flatten([itemStyle, {height: itemHeight({section, index}), overflow: 'hidden'}])}>
        {renderItem({item: data[section].items[index], index})}
    </View>)
}
const RenderSection = (section, data, renderSection, sectionStyle, sectionHeight) => {
    return (<View style={StyleSheet.flatten([sectionStyle, {height: sectionHeight(section), overflow: 'hidden'}])}>
        {renderSection({section: data[section], index: section})}
    </View>)
}
const List = forwardRef(({
                             data,
                             renderItem,
                             ListFooterComponent,
                             ListHeaderComponent,
                             onRefresh,
                             onEndReached,
                             itemHeight,
                             sectionHeight,
                             renderSection,
                             loadingCompleted,
                             style = {},
                             refreshStyle = {},
                             endReachedStyle = {}
                         }, ref) => {
    const listRef = useRef(null)
    useImperativeHandle(ref, () => {
        return {
            ...listRef.current || {},
            scrollToStart: () => {
                console.log("靠转到scrollToStart")
                listRef.current.scrollToIndexPath({section: 0, row: 0})
            },
            scrollToEnd: () => {
                let row = data[data.length - 1].items.length - 1
                listRef.current.scrollToIndexPath({section: data.length - 1, row})
            },
            scrollToIndex: (index) => {
                if (data.length > 1) {
                    console.warn("此api适用于普通列表，分组列表请使用scrollToSectionIndex")
                }
                if (index >= data[0].length) {
                    index = data[0].length - 1
                }
                listRef.current.scrollToIndexPath({section: 0, row: index})
            },
            scrollToSectionIndex: (section) => {
                if (section >= data.length) {
                    section = data.length - 1
                }
                listRef.current.scrollToIndexPath({section: section, row: 0})
            }
        }
    })

    const endRefresh = () => {
        if (listRef && listRef.current) {
            listRef.current.endRefresh()
        }
    }
    const _onRefresh = () => {
        onRefresh && onRefresh(endRefresh)
    }
    const endLoading = () => {
        if (listRef && listRef.current) {
            listRef.current.endLoading
        }
    }
    const _onEndReached = () => {
        onEndReached && onEndReached(endLoading)
    }

    if (!itemHeight) {
        throw new Error("必须指定每一项的高度")
    } else if (typeof itemHeight !== 'function') {
        throw new Error("itemHeight需要的类型是函数，并不是：", typeof (itemHeight))
    }
    return (
        <LargeList
            data={data}
            ref={listRef}
            style={style}
            {...onRefresh && {refreshHeader: __Refresh(refreshStyle), onRefresh: _onRefresh}}
            {...onEndReached && {loadingFooter: __EndReached(endReachedStyle), onEndReached: _onEndReached}}
            heightForIndexPath={itemHeight}
            renderHeader={ListHeaderComponent}
            renderFooter={ListFooterComponent}
            renderSection={renderSection}
            allLoaded={loadingCompleted}
            heightForSection={sectionHeight}
            renderIndexPath={renderItem}/>
    )
})


const SwitchEmptyOrList =
    forwardRef(({
                    data, // 数据，一维数组
                    sections,
                    renderItem,
                    itemStyle,
                    renderSection,
                    sectionStyle,
                    sectionHeight = () => 0,
                    itemHeight,
                    ListEmptyComponent = () => null,
                    ...props
                }, ref) => {
        const _data = getData(data, sections)
        if (_data.length === 0) {
            return ListEmptyComponent()
        } else {
            return (<List
                data={_data}
                ref={ref}
                renderItem={({section, row}) => RenderItem(section, row, _data, renderItem, itemStyle, itemHeight)}
                {..._data.length > 1 && {
                    renderSection,
                    sectionHeight: (section) => RenderSection(section, _data, renderSection, sectionStyle, sectionHeight)
                }}
                itemHeight={itemHeight}
                {...props} />)
        }
    })


export default SwitchEmptyOrList
