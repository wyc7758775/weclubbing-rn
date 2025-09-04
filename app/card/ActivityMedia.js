import { ListView, Platform, View } from "react-native";
import constant from "../core/constant";
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import Display from "../core/Display";
import MediaEditor from "../component/MediaEditor";
import api from "../core/api";
import MediaView from "../component/MediaView";
import ImageEditor from "../component/ImageEditor";

/**
 * 名片编辑 视频上传控件
 * author lhf
 * date 2019-12-18 11:23:50
 */
class ActivityMedia extends Component<{}> {

    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
    }

    static defaultProps = {
        off: 40,
        data: null,//图片数组
        size: 6,//图片允许多少张
        line: 5,//每行显示多少个
        contentWidth: null,
        onSave: null,//图片保存
        upload: null,
        uploads: null,
        pic: false,//如果是上传图片
        uploadPath: "merchant/event",
        count: 1,
        mediaType: null,
        borderColor: null,
        width: 100,//图片上传宽度
        height: 100,//图片上传高度
        showAdd: true,
        showDelete: true,
        dataVideo: null,
        onSaveVideo: null,
        video: false,//如果是上传视频
        borderRadius: 0,
        longFigure: false,
        showImageAdd: true,//是否允许编辑图片
        parentWidth: constant.WINDOW.width,
        videoText: "封面视频",//视频封面提示语
        imageText: "图片",//视频封面提示语
        uptime: 1000*60,//默认上传视频长度 1分钟
        durationLimit: 60 * 60 * 3, //视频筛选最大秒数
    };

    props: {
        off: PropTypes.number,
        data: any,
        size: PropTypes.number,
        line: PropTypes.number,
        contentWidth: any,
        onSave: PropTypes.func,
        upload: PropTypes.func,
        uploads: PropTypes.func,
        uploadPath: PropTypes.string,
        showAdd: PropTypes.bool,
        showDelete: PropTypes.bool,
        longFigure: PropTypes.bool,
        width: PropTypes.number,
        height: PropTypes.number,
        count: PropTypes.number,
        dataVideo: any,
        onSaveVideo: PropTypes.func,
        video: PropTypes.bool,
        pic: PropTypes.bool,
        showImageAdd: PropTypes.bool,
        parentWidth: PropTypes.number,
        videoText: PropTypes.string,
        imageText: PropTypes.string,
        uptime: PropTypes.number,
        borderRadius: PropTypes.number,
        borderColor: PropTypes.string,
        durationLimit: PropTypes.number,
    };
    editSaves = (key, data) => {
        var src = this.src;
        if (key != -1) {
            src = [];
        }
        for (var i = 0; i < data.length; i++) {
            if (data[i]) {
                src.push(data[i]);
            }
            if (src && src.length >= this.props.size) {
                break;
            }
        }
        this.props.onSave(this.check(src));
    };

    editSave = (key, data) => {
        var src = this.src;
        if (key == -1) {
            src.push(data);
        } else {
            src[key] = data;
        }
        this.props.onSave(this.check(src));
    };
    editSaveVideo = (key, data) => {
        var arr = [data];
        this.props.onSaveVideo(this.check(arr));
    };

    check = (src) => {
        var des = [];
        for (var i = 0; i < src.length; i++) {
            if (src[i]) {
                des.push(src[i]);
            }
            if (des && des.length >= this.props.size) {
                break;
            }
        }
        return des;
    };

    render() {
        let data = this.props.data;
        let urls = data ? data : [];
        let list = [];
        let fileList = [];
        let index = 0;
        let src = [];



        for (var i = 0; i < urls.length; i++) {
            if (urls[i]) {
                var url = urls[i].trim();
                if (url.length > 0) {
                    var uri = api.toUrl(url);
                    var item = { index: index, uri: url, source: { uri: uri } };
                    list.push(item);
                    fileList.push(uri);
                    src.push(url);
                    index++;
                    if (list.length >= this.props.size) {
                        break;
                    }
                }
            }
        }
        this.src = src;
        //图片少于长度或者不准上图了才会给上图
        if (list.length < this.props.size && this.props.showImageAdd) {
            list.push({ index: -1, uri: null, source: null });
        }

        //处理视频
        if (this.props.video) {
            if (this.props.dataVideo && this.props.dataVideo.length > 0) {
                list.unshift({ index: -2, uri: this.props.dataVideo[0], source: { uri: this.props.dataVideo[0] } });
            } else if (this.props.showImageAdd) {
                list.unshift({ index: -2, uri: null, source: { uri: null } });
            }

        }

        let dataSource = this.ds.cloneWithRows(list);
        let iw = (this.props.parentWidth - (this.props.line - 1) * Display.w1(15)) / this.props.line - 3;
        let ih = iw;
        //上传成功的照片点击能放大查看
        return (
            <View style={{ backgroundColor: 'transparent' }}>
                <ListView dataSource={dataSource}
                    renderRow={(data) => {
                        // 判断ios count为1时才能裁剪图片
                        let count = data.index == -1 ? this.props.size - src.length : 1;
                        if (Platform.OS === 'ios' && !this.props.longFigure) {
                            count = 1;
                        }
                        return (

                            <View key={"v" + data.index}>
                                {
                                    data.index == -2 && this.props.video ?
                                        <View>
                                            {
                                                data.uri == null ?
                                                    <View style={{ marginRight: Display.w1(15), marginTop: Display.w1(15) }}>
                                                        <MediaEditor key={"" + data.index}
                                                            isCompress={true}
                                                            borderColor={this.props.borderColor}
                                                            width={this.props.width} height={this.props.height} mediaType={'video'} showAdd={this.props.showAdd} showDelete={this.props.showDelete}
                                                            source={data.source} data={data.index}
                                                            count={count}
                                                            borderRadius={this.props.borderRadius}
                                                            uptime={this.props.uptime}
                                                            onSave={this.editSaveVideo}
                                                            upload={this.props.upload}
                                                            uploads={this.props.uploads}
                                                            uploadPath={this.props.uploadPath}
                                                            durationLimit={this.props.durationLimit} />
                                                    </View>
                                                    :
                                                    <View style={{ marginRight: Display.w1(15), marginTop: Display.w1(15) }}>
                                                        <MediaView width={this.props.width} height={this.props.height} source={data.source} data={data.index} index={data.index} list={[data.uri]}
                                                            showDelete={this.props.showDelete} onSave={this.editSaveVideo} />
                                                    </View>
                                            }
                                        </View> :
                                        <View>
                                            {
                                                data.index == -1 && this.props.pic ?
                                                    <View style={{ marginRight: Display.w1(15), marginTop: Display.w1(15) }}>
                                                        <ImageEditor key={"" + data.index}
                                                            imageWidth={this.props.width}
                                                            imageHeight={this.props.height}
                                                            miniWidth={300}
                                                            miniHeight={300}
                                                            borderRadius={this.props.borderRadius}
                                                            isCompress={true}
                                                            borderColor={global_mainColor.mainColor}
                                                            width={iw} height={ih} mediaType={'image'} showAdd={this.props.showAdd} showDelete={this.props.showDelete}
                                                            source={data.source} data={data.index}
                                                            count={count}
                                                            onSave={this.editSave} onSaves={this.editSaves} upload={this.props.upload} uploads={this.props.uploads}
                                                            uploadPath={this.props.uploadPath} />
                                                    </View>
                                                    :
                                                    <View style={{ marginRight: Display.w1(15), marginTop: Display.w1(15) }}>
                                                        <MediaView width={iw} height={ih} source={data.source} data={data.index} index={data.index} list={fileList}
                                                            showDelete={this.props.showDelete} onSave={this.editSave} onSaves={this.editSaves} />
                                                    </View>
                                            }
                                        </View>
                                }
                            </View>
                        );
                    }}
                    showsVerticalScrollIndicator={false}
                    enableEmptySections={true}
                    removeClippedSubviews={false}
                    contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', width: this.props.parentWidth ? this.props.parentWidth : iw }}
                    scrollEnabled={false} />
            </View>
        );
    }
}

export default ActivityMedia;
