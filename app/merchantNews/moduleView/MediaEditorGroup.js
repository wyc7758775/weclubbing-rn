import React, {PureComponent} from 'react';

import {
    Text,
    View,
    ListView,
} from 'react-native';

import PropTypes from 'prop-types';

import MediaView from "../../component/MediaView";
import constant from "../../core/constant";
import api from "../../core/api";
import styles from "../../core/styles";
import MediaEditor from "../../component/MediaEditor";

class MediaEditorGroup extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
    }

    static defaultProps = {
        off:40,
        data:null,
        size:9,
        line:3,

        onSave:null,
        upload:null,
        uploads:null,
        uploadPath:"media",
        count:1,
        videoCount:0,
        mediaType:null,
        width:constant.WINDOW.width,
        showAdd:true,
        showDelete:true,
        uploadProgressBlock:null,
    };

    props : {
        off:PropTypes.number,
        data:any,
        size:PropTypes.number,
        line:PropTypes.number,

        onSave:PropTypes.func,
        upload:PropTypes.func,
        uploads:PropTypes.func,
        uploadPath:PropTypes.string,

        showAdd:PropTypes.bool,
        showDelete:PropTypes.bool,
        width: PropTypes.number,
        count: PropTypes.number,
        videoCount: PropTypes.number,
        mediaType:PropTypes.string,
        uploadProgressBlock:PropTypes.func,
    };

    editSaves = (key, data) => {
        var src = this.src;
        if(key != -1){
            src = [];
        }
        for(var i = 0; i < data.length; i ++){
            if(data[i]) {
                src.push(data[i]);
            }
            if(src && src.length >= this.props.size){
                break;
            }
        }
        this.props.onSave(this.check(src));
    };

    editSave = (key, data) => {
        var src = this.src;
        if(key == -1){
            src.push(data);
        } else {
            src[key] = data;
        }
        this.props.onSave(this.check(src));
    };

    check = (src) => {
        var des = [];
        for(var i = 0; i < src.length; i ++){
            if(src[i]) {
                des.push(src[i]);
            }
            if(des && des.length >= this.props.size){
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

        for(var i = 0; i < urls.length; i ++){
            if(urls[i]) {
                var url = urls[i].trim();
                if (url.length > 0) {
                    var uri = api.toUrl(url);
                    var item = {index:index, uri:url, source:{uri:uri}};
                    list.push(item);
                    fileList.push(uri);
                    src.push(url);
                    index++;
                    if(list.length >= this.props.size){
                        break;
                    }
                }
            }
        }

        this.src = src;

        if(list.length < this.props.size){
            list.push({index:-1, uri:null, source:null});
        }

        let dataSource = this.ds.cloneWithRows(list);
        let p = 4;
        let w = this.props.width - this.props.off - 2 * p;
        let len = this.props.line;

        let iw = (w - len * 2 * p) / len;
        //上传成功的照片点击能放大查看
        return(
            <View style={[styles.container]}>
                <ListView dataSource={dataSource}
                          renderRow={(data) => { return (
                              <View key={"v" + data.index} style={{margin:p}}>
                                  {
                                      data.index == -1 ?
                                          <MediaEditor key={"" + data.index}
                                                       width={iw} height={iw} mediaType={this.props.mediaType} showAdd={this.props.showAdd} showDelete={this.props.showDelete}
                                                       source={data.source} data={data.index} count={data.index == -1 ? this.props.size - src.length : 1} videoCount={this.props.videoCount}
                                                       onSave={this.editSave} onSaves={this.editSaves} upload={this.props.upload} uploads={this.props.uploads}
                                                       uploadProgressBlock={this.props.uploadProgressBlock}
                                                       uploadPath={this.props.uploadPath}/>
                                          :
                                          <MediaView width={iw} height={iw} source={data.source} data={data.index} index={data.index} list={fileList} key={data.index}
                                                     showDelete={this.props.showDelete} onSave={this.editSave} onSaves={this.editSaves}/>
                                  }
                              </View>
                          ); }}
                          initialListSize={this.props.size}
                          enableEmptySections={true} removeClippedSubviews={false}
                          contentContainerStyle={{flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:w,}}
                          scrollEnabled={false}/>
            </View>
        );

    }

}

export default MediaEditorGroup;
