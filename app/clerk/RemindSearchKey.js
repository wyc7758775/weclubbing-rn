import React  from 'react'
import {
    View, StyleSheet, Text, TouchableOpacity
} from 'react-native'
import PropTypes from 'prop-types';

import NavView from "../core/NavView"
import comStyles from "../core/styles"
import Display from '../core/Display'
import TextView from "../component/TextView"
import constant from "../core/constant"
import ScrollView from "../component/scrollview"
import util from "../core/util";

export default class RemindSearchKey extends NavView{
    constructor(props) {
        super(props)
        this.state = {
        }
    }
    static defaultProps = {
        value: '',
        remindKeys: [],
        isShow: false
    }
    props: {
        value: PropTypes.string,
        remindKeys: PropTypes.array,
        isShow: PropTypes.bool
    }
    /**
     * 高亮输入的关联字体，需要将得到的字符串转为数组再进行遍历并判断
     */
    render() {
        const { value, remindKeys, isShow, getRemindItem } = this.props
        return (
            <ScrollView
                alwaysBounceVertical={true}
                scrollIndicatorInsets={{ right: 1 }}
                style={[comStyles.container, curStyles.box, { display: isShow? 'flex': 'none' }]}>
                {
                    remindKeys.map((item, index) => {
                        return (
                            <TouchableOpacity key={index} style={[comStyles.line, curStyles.itemBox, comStyles.bottom]} onPress={() => getRemindItem(item)}>
                                {this.itemRemindView(item)}
                                <TextView style={curStyles.proFont}>{ item.position }</TextView>
                            </TouchableOpacity>
                        )
                    })
                }
            </ScrollView>
        )
    }
    itemRemindView = (item) => {
        console.warn((this.isEmojiCharacter(item.name)))
        if (this.isEmojiCharacter(item.name)) return
        try {
            return (
                <View style={[comStyles.line, comStyles.middle]}>
                    {
                        item.name.split('').map((nameItem, nameIndex) => {
                            return (
                                <TextView key={nameIndex} style={[curStyles.nameFont, this.isHightLight(nameItem)? {color: 'red'}: {}]}>{ nameItem }</TextView>
                            )
                        })
                    }
                </View>
            )
        } catch (e) {

        }

    }

     isEmojiCharacter(substring) {
        for ( var i = 0; i < substring.length; i++) {
            var hs = substring.charCodeAt(i);
            if (0xd800 <= hs && hs <= 0xdbff) {
                if (substring.length > 1) {
                    var ls = substring.charCodeAt(i + 1);
                    var uc = ((hs - 0xd800) * 0x400) + (ls - 0xdc00) + 0x10000;
                    if (0x1d000 <= uc && uc <= 0x1f77f) {
                        return true;
                    }
                }
            } else if (substring.length > 1) {
                var ls = substring.charCodeAt(i + 1);
                if (ls == 0x20e3) {
                    return true;
                }
            } else {
                if (0x2100 <= hs && hs <= 0x27ff) {
                    return true;
                } else if (0x2B05 <= hs && hs <= 0x2b07) {
                    return true;
                } else if (0x2934 <= hs && hs <= 0x2935) {
                    return true;
                } else if (0x3297 <= hs && hs <= 0x3299) {
                    return true;
                } else if (hs == 0xa9 || hs == 0xae || hs == 0x303d || hs == 0x3030
                    || hs == 0x2b55 || hs == 0x2b1c || hs == 0x2b1b
                    || hs == 0x2b50) {
                    return true;
                }
            }
        }
    }
    // 是否存在在输入框中，高亮的字体
    isHightLight = (data) => {
        const { value } = this.props

        if (!data || !value) return false
        let index = value.indexOf(data)
        if (index > -1) {
            return true
        } else {
            return false
        }
    }
}
const curStyles = StyleSheet.create({
    box: {
        width: constant.WINDOW.width,
        paddingLeft: Display.w1(48),
        paddingRight: Display.w1(16),
    },
    itemBox: {
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#EEEEEE',
        width: constant.WINDOW.width,
        paddingBottom: Display.w1(12),
        paddingTop: Display.w1(12),
    },
    nameFont: {
        fontSize: util.displayFontSizeLock(14),
        color: '#323232',
        fontWeight: '600'
    },
    proFont: {
        fontSize: util.displayFontSizeLock(10),
        color: '#A0A0A0',
        marginLeft: Display.w1(4)
    }
})
