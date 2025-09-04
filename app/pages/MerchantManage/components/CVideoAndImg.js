/**
    @activeName: 分离
    @description: 没有进行组件化
    @author: 吴雨村
    @time: 2020-10-12 14:25:21
**/
import React, {Component} from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image
} from 'react-native'
import Display from "../../../core/Display"
import PropTypes from 'prop-types'
import TextView from "../../../component/TextView"
import standard from "../../../core/UploadStandard"
import ActivityNewMedia from "../../../group/ActivityNewMedia"
import api from "../../../core/api"


export default class CVideoAndImg extends Component{
    constructor(props) {
        super(props)
    }

    static defaultProps = {
        name: '名称',
        value: '属性',
        inputType: 'input' // input - category
    }

    props: {
        name: PropTypes.string,
        value: PropTypes.any,
        onPress: () => void,
        inputType: PropTypes.string
    }

    titleView = () => {
        return (
            <View style={[{marginTop: Display.w1(10), paddingLeft: Display.w1(15), paddingRight: Display.w1(15)}]}>
                <TextView style={{fontSize: 16, color: '#323232'}}>视频图片</TextView>
                <TextView style={{
                    fontSize: 12,
                    color: '#a0a0a0',
                    marginTop: Display.w1(6)
                }}>{standard.IMAGE_DEFAULT}</TextView>
            </View>
        )
    }

    swiperView = () => {
        const { swiperPicture, swiperOnSave, videoList, videoPath, swiperOnSaveVideo } = this.props
        return (
            <View style={[{marginLeft: Display.w1(15), marginTop: Display.w1(10)}]}>
                <ActivityNewMedia
                    data={swiperPicture}
                    size={6}
                    width={1000}
                    height={1000}
                    videoText={"视频(选填)"}
                    imageText={"轮播图"}
                    onSave={(arr) => swiperOnSave(arr)}
                    parentWidth={Display.w1(345)}
                    video={true}
                    dataVideo={videoList}
                    videoPath={videoPath}
                    onSaveVideo={(arr, Path) => swiperOnSaveVideo(arr, Path)}
                    upload={api.uploadFile} uploads={api.uploadFiles}
                    uploadPath="merchant/event"/>
            </View>
        )
    }
    detailView = () => {
        const { detailPicture, detailOnSave  } = this.props
        return (
            <View style={[{marginLeft: Display.w1(15), marginTop: Display.w1(10), marginBottom: Display.w1(15)}]}>
                <ActivityNewMedia
                    data={detailPicture}
                    size={18}
                    imageText={"详情长图"}
                    onSave={(arr) => detailOnSave(arr)}
                    parentWidth={Display.w1(345)}
                    video={false}
                    longFigure={true}
                    upload={api.uploadFile} uploads={api.uploadFiles}
                    uploadPath="merchant/event"/>
            </View>
        )
    }

    render () {
        return (
            <View>
                { this.titleView() }
                {/*活动配图*/}
                { this.swiperView() }
                <View style={curStyle.standardBox}>
                    <TextView style={curStyle.standardFont}>{standard.IMAGE_DETAIL}</TextView>
                </View>
                { this.detailView() }
            </View>
        )
    }
}
const curStyle = StyleSheet.create({
    standardFont: {
        fontSize: 12, color: '#a0a0a0'
    },
    standardBox: {
        marginTop: Display.w1(20), paddingLeft: Display.w1(15), paddingRight: Display.w1(15)
    },

})
