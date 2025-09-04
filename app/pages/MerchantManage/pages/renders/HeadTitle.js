import React, {Component} from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image
} from 'react-native'
import PropTypes from 'prop-types'
import TextView from "../../../../component/TextView"
import Display from "../../../../core/Display"
import press from "../../../../core/press";
import TitleBar from "../../../../component/TitleBar";
import NavView from "../../../../core/NavView";
import styles from "../../../../core/styles";
import IndustryConstant from "../../../../industry/IndustryConstant";


export default class HeadTitle extends NavView {
    constructor(props) {
        super(props)
    }

    static defaultProps = {
        type: 'original',
    }

    props: {
        type: PropTypes.string
    }

    render() {
        const { type } = this.props
        let titleString = type === 'original' ? '原价商品' : type === 'inreward' ? '名片商城' : '全民赚佣'
        let titleTypeString = type !== 'inreward' ? '公域流量' : '私域流量'
        const titleView = <View style={{justifyContent: 'center'}}>
            <TextView style={curStyles.title}>{titleString}</TextView>
            <TextView style={curStyles.subhead}>{titleTypeString}</TextView>
        </View>
        const rightView = <TouchableOpacity
            style={[styles.line, styles.middle, {marginRight: Display.w1(15)}]}
            onPress={press.onPress(() => {
                this.openView('HtmlContent', {
                    content: {
                        title: '说明',
                        url: IndustryConstant.link_playIntroduce
                    }
                });
            })}>
            <Image style={curStyles.imgBox}
                   source={require("../../../../img/icon/icon_circle_question.png")}/>
        </TouchableOpacity>
        return (
            <TitleBar leftView={this.getBackView()} titleView={titleView} rightView={rightView}/>
        )
    }
}

const curStyles = StyleSheet.create({
    title: {
        fontSize: 18, color: '#37424d', textAlign: 'center'
    },
    subhead: {
        fontSize: 10, color: '#808080', textAlign: 'center', marginTop: Display.w1(2)
    },
    imgBox: {
        width: Display.w1(20), height: Display.w1(20),
         tintColor: '#37424d'
    },
})
