import React from 'react'
import {
    View,
    ActivityIndicator
} from "react-native"
import TextView from '../../../../component/TextView'

const ListLoading = (props) => {
    const { isLoadMore } = props

    return (
        <View style={{
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 10,
            height: 44,
            width: '100%',
            opacity: isLoadMore ? 1: 0
        }}>
            <ActivityIndicator size="small" color="#888888" />
            <TextView 
                style={{fontSize: 14,
                color: '#555555',
                marginLeft: 7}
                } 
                fontSize={14}>
                    数据加载中…
            </TextView>
        </View>
    )
}

export default ListLoading