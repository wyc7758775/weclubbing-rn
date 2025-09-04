import React, { Component } from 'react'
import { View, Text, StyleSheet, RefreshControl, FlatList, TouchableOpacity } from 'react-native'
import Display from '../../core/Display'
import PropTypes from 'prop-types';
import NomalEmpty from "../../empty/NomalEmpty"
import comStyles from "../../core/styles";
import press from "../../core/press";
import TextView from "../../component/TextView";
import util from "../../core/util";

export default class CopartnerListByMore extends Component {
    _keyExtractor = (item, index) => item.code + 'index' + index
    constructor(props) {
        super(props)
        this.state = {
            categoryCode: null
        }
    }
    componentWillReceiveProps(nextProps) {
        const { categoryCode } = this.state
        this.setState({
            categoryCode: nextProps.categoryCode
        })
    }

    componentDidMount() {
        this.props.onRef(this)
    }

    render() {
        const { data = [] } = this.props
        return (
            <View style={[styles.container]}>
                <FlatList
                    data={data}
                    renderItem={({ item, key }) => this.itemView(item, key)}
                    keyExtractor={this._keyExtractor}
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}
                    onScrollToIndexFailed={()=>{}}
                    // style={{ marginRight: Display.w1(36) }}
                    ref={(ref) => {
                        if (ref) {
                            this.categoryScrollView = ref
                        }
                    }}
                />
            </View>
        )
    }

    itemView = (item, key) => {
        const { categoryCode, data = [] } = this.props
        let bSelect = categoryCode === item.code
        return (
            <View>
                { item.name ?
                    <TouchableOpacity
                        key={key}
                        style={[comStyles.centerView, styles.itemBox, { backgroundColor: bSelect ? '#2E6DFF0D' : "#ffffff", }]}
                        onPress={press.onPress(this.changeEventType, item.code)}>
                        <TextView style={[styles.itemFont, { color: bSelect ? "#2E6DFF" : "#37424D" }]} numberOfLines={1}>{item.name}</TextView>
                    </TouchableOpacity> : null
                }
            </View>

        )
    }
    changeEventType = (code) => {
        
        this.setState({ categoryCode: code }, () => {
            let index = 0;
            for (var i = 0; i < this.props.data.length; i++) {
                if (code == this.props.data[i].code) {
                    index = i;
                    break;
                }
            }
            
            if (this.categoryScrollView) {
                try {
                    if (code == 0 || (index > this.props.data.length - 4)) {
                        this.categoryScrollView.scrollToEnd()
                    } else {
                        let params = {
                            animated: true,
                            index: index,
                            viewPosition: 0,
                        }
                        console.log('点击了类别参数：', params, '和' ,this.props.data.length)
                        this.categoryScrollView.scrollToIndex(params)
                    }
                } catch (e) {
                    console.log('错误：', e)
                }
            }
            this.props.changeEventType(code)
        })
    }
}

const styles = StyleSheet.create({
    container: {
        width: Display.w1(305),
    },
    itemBox: {
        height: Display.w1(28),
        maxWidth: Display.w1(150),
        minWidth: Display.w1(72),
        marginRight: Display.w1(12),
        paddingLeft: Display.w1(10),
        paddingRight: Display.w1(10),
        borderRadius: 14,
    },
    itemFont: { fontSize: util.displayFontSizeLock(12) }
})
