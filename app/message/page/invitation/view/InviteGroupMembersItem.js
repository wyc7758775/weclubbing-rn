import {
    Dimensions,
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../../../core/NavView";
import Toast from "react-native-root-toast";
import api from "../../../../core/api";
import styles from "../../../../core/styles";
import Display from "../../../../core/Display";
import constant from "../../../../core/constant";
import ImageCache from "../../../../component/ImageCache";
import TextView from "../../../../component/TextView";
import React from "react";

const RNFS = require('react-native-fs');
const screenW = Dimensions.get('window').width;
export default class InviteGroupMembersItem extends NavView {

    constructor(props) {
        super(props);
        this.state = {

        };
    }

    static defaultProps = {
        data:null,
        selected:false,
        onPressSelectEdit:null,
    };

    props : {
        data:any,
        selected:PropTypes.bool,
        onPressSelectEdit:PropTypes.func,
    };

    componentDidMount(){

    }

    componentWillUnmount(){

    }

    _chatNameClick =()=> {
        if (this.props.onPressSelectEdit) {
            this.props.onPressSelectEdit();
        }
    }

    render() {

        if (this.props.data == null && this.props.data == undefined){
            return null;
        }
        let data = this.props.data;

        return(
            <TouchableOpacity
                activeOpacity={1}
                style={[styles.line,styles.middle,{height: Display.w1(56),
                    width: constant.WINDOW.width-50,
                    paddingLeft: 10,
                    paddingRight: 10,
                    borderBottomColor: '#F4F4F4',
                    borderBottomWidth: 0.5,}]}
                onPress={()=> {
                    this._chatNameClick(data)
                }}>
                <View style={[{marginLeft:Display.w1(8)}]}>
                    {
                        this.props.selected ?
                            <Image source={require('../../../../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                            :
                            <Image source={require('../../../../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                    }
                </View>
                <View style={[{marginLeft:Display.w1(10)}]}>
                    <ImageCache thumbnailRatio={0.6} width={Display.w1(32)} height={Display.w1(32)} borderRadius={Display.w1(6)} source={api.toSource(data.headimg?data.headimg:'')} />
                </View>
                <View style={{marginLeft:Display.w1(16)}}>
                    <View style={styles.line}>
                        <TextView style={{color:"#323232", fontSize:16}}>{data.name ? data.name : data.nickname}</TextView>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

}
