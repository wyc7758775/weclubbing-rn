import React, {Component} from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image
} from 'react-native'
import PropTypes from 'prop-types'
import Display from "../../../../core/Display"
import press from "../../../../core/press"
import styles from "../../../../core/styles"
// import pageStyles from "../../../GoodsManage/styles/activityAndProductNewStyles"
import TextView from "../../../../component/TextView"
import constant from "../../../../core/constant";
import IndustryConstant from "../../../../industry/IndustryConstant"
import CButton from "../../components/CButton";
import NavView from "../../../../core/NavView";


export default class ReleaseProductButton extends NavView {
    constructor(props) {
        super(props)
    }

    static defaultProps = {
        name: '名称',
    }

    props: {
        name: PropTypes.string,
        onPress: () => void,
    }

    render() {
        const {onPress} = this.props
        return (
            <View>
                <View style={[styles.middle, {flex: 1,
                    flexDirection: 'row'}]}>
                    <CButton name={'发布新建'} onPress={() => onPress('发布新建')}/>
                    <CButton name={'保存草稿箱'} onPress={() => onPress('保存草稿箱')} type={'plain'}/>
                </View>

                <TouchableOpacity
                    style={[styles.line, styles.centerView, {
                        marginBottom: Display.w1(20),
                        width: constant.WINDOW.width
                    }]}
                    onPress={press.onPress(() => {
                        this.openView('HtmlContent', {
                            content: {
                                title: '说明',
                                url: IndustryConstant.link_publicIntroduce
                            }
                        });
                    })}>
                    <Image style={{tintColor: global_mainColor.mainColor, width: Display.w1(12), height: Display.w1(12)}}
                           source={require("../../../../img/icon/help.png")}/>
                    <TextView style={[styles.fontBlue12, {marginLeft: Display.w1(6)}]}>商品发布规范</TextView>
                </TouchableOpacity>
            </View>
        )
    }
}
const mainColor = '#5ABDFF'
const curStyles = StyleSheet.create({})
