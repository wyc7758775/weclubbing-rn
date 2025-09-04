import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Dimensions, Image, TouchableOpacity, Keyboard, DeviceEventEmitter, FlatList, View} from "react-native";

import NavView from "../../../../core/NavView";
import styles from "../../../../core/styles";
import Display from "../../../../core/Display";
import util from "../../../../core/util";
import TextView from "../../../../component/TextView";

import NewsUtil from "../../../NewsUtil";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//描述view
class DescriptionView extends NavView{

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        data:null,
        itemHeightData:null,
    };

    props : {
        data:any,   //动态item数据
        itemHeightData:any,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    getDescription = () => {
        let description = "";
        // if (this.props.data && this.props.data.description) {
        //     description = this.props.data.description;
        // }
        if (this.props.data && this.props.data.json && this.props.data.json.length > 0) {
            var jsonArr = util.jsonParse(this.props.data.json);
            for (var i = 0; i < jsonArr.length; i++) {
                var item = jsonArr[i];
                if (item.type == 'text') {
                    description = item.value;
                    break;
                }
            }
        }
        return description;
    }

    render() {
        if (!this.props.data){
            return null;
        }

        let data = this.props.data;

        let description = this.getDescription();

        let height = 0;
        let lineNum = 1;
        if (this.props.itemHeightData && this.props.itemHeightData.textHeight) {
            height = this.props.itemHeightData.textHeight;
        }
        if (this.props.itemHeightData && this.props.itemHeightData.lineNum) {
            lineNum = this.props.itemHeightData.lineNum;
        }
        return (
            <View style={[styles.center, {height:height}]}>
                {
                    (description && description.length > 0) ?
                        <TextView trim={false} style={{fontSize:14, color:'#37424D', lineHeight:NewsUtil.ex_textLineHeight}} numberOfLines={lineNum}>{description}</TextView>:null
                }
            </View>
        );
    }

}

export default DescriptionView;
