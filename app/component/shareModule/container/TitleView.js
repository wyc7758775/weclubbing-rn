import React,{ Component} from 'react'
import PropTypes from 'prop-types'
import {
    StyleSheet,
    View,
    Image,
    TouchableOpacity,
} from 'react-native'
import styles from "../../../core/styles"
import * as Display from "../../../core/Display"
import TextView from "../../TextView"
import ShopTitle from "../renders/ShopTitle";

export default class TitleView extends Component {
    constructor(props) {
        super(props)
    }

    props: {
        type: PropTypes.string,
        data: PropTypes.any,
        extraData: PropTypes.object,
        isMineClerk: PropTypes.any,
        isStaff: PropTypes.any
    }

    render() {
        const {type} = this.props
        if (type === 'estate' || type === 'merchant') {
            return this.merchantView()
        } else if (type === 'estateProject' || type === 'layout' || type === 'shopProduct') {
            return this.shopTitleView()
        } else if (type === 'pushLive') {
            return this.pushLiveView()
        } else if (type === 'clerk') {
            return this.clerkTitleView()
        } else if (type === 'pullLive') {
            return this.pullLiveView()
        } else {
            return this.defaultView()
        }
    }
    defaultView = () => {
        return (
            <View style={[styles.middle, styles.center, curStyles.titleBox]}>
                <TextView style={[styles.fontDeep14]}>分享</TextView>
            </View>
        )
    }
    merchantView = () => {
        return (
            <View style={[styles.middle, styles.center, curStyles.titleBox]}>
                <TextView style={[styles.fontDeep14]}>分享主页</TextView>
            </View>
        )
    }

    shopTitleView = () => {
        let { data, extraData } = this.props
        return (
            <ShopTitle data={data} extraData={extraData}/>
        )
    }
    clerkTitleView = () => {
        return (
            <View style={[styles.middle, styles.center, curStyles.titleBox]}>
                <TextView style={[styles.fontDeep14, { color: global_mainColor.mainColor }]}>分享名片</TextView>
            </View>
        )
    }
    pushLiveView = () => {
        return (
            <View style={[styles.middle, styles.center, curStyles.titleBox]}>
                <TextView style={[styles.fontDeep14]}>
                    分享直播间，邀请小伙伴们来观看直播吧
                </TextView>
            </View>
        )
    }
    pullLiveView = () => {
        let { extraData } = this.props
        return (
            <View style={[styles.middle, styles.center, curStyles.titleBox]}>
                <TextView style={[styles.fontDeep14]}>
                    {extraData.itemString}
                    {/*测试*/}
                </TextView>
            </View>
        )
    }
}
const curStyles = StyleSheet.create({
    titleBox: {
        height:30, paddingTop: Display.w1(10)
    }
})
