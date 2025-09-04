import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, ListView} from "react-native";

import press from "./core/press";
import styles from "./core/styles";
import Display from "./core/Display";
import util from "./core/util";
import constant from "./core/constant";
import api from "./core/api";

import TextView from "./component/TextView";
import Dot from "./component/Dot";
import MediaView from "./component/MediaView";
import Toast from "react-native-root-toast";

class MerchantServerListItem extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            userData:this.props.userData ? this.props.userData : null
        };

        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
    }

    static defaultProps = {
        padding:Display.w1(15),
        imageWidth:40,
        imageHeight:40,
        code:null,
        userData:null,
        fileUrls:null,
        data:null,
        type:'',
        onPressDel:null,
    };

    props : {
        padding:PropTypes.number,
        imageWidth:PropTypes.number,
        imageHeight:PropTypes.number,
        code:PropTypes.number,
        type:PropTypes.string,
        data:any,
        userData:any,
        fileUrls:any,
        onPressDel:PropTypes.func,
    };

    componentDidMount() {
        if (!this.props.userData) {
            api.personalInfo(this.props.userId, this.infoSuccess);
        }
    }

    componentWillUnmount(){
    }

    infoSuccess = (status, resultCode, message, data) => {
        if(data){
            this.setState({userData: data});
        }
    }

    btnDeldete = (id) => {
        util.AlertDialog('提示','是否删除此动态', ()=>{this.deldete(id)});
    }

    deldete =(id)=>{
        if (api.d.user && api.d.user.id == this.props.userId) {
            api.bizUserMerchantNewDel(id, this.newDelSuccess, this.newDelError);
        }
    }

    newDelSuccess = (status, resultCode, message, data) => {
        if (this.props.onPressDel) {
            this.props.onPressDel();
        }
        Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    newDelError = (status, resultCode, message, data) => {
        Toast.show("删除失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    render() {
        let user = this.state.userData;

        // user.age = new Date().getFullYear() - util.date(user.birthday).getFullYear();
        let userId = this.props.userId;

        let dis = "未定位";
        let city = api.d.city;
        let locationCity = api.d.locationCity;
        if (this.state.userData){
            if(locationCity){
                if(city && locationCity.id == city.id){
                    dis = util.disfix(this.state.userData.dis,api.d.lng, api.d.lat);
                }
            } else {
                dis = util.disfix(this.state.userData.dis,api.d.lng, api.d.lat);
            }
        }

        let p = 6;
        let w = constant.WINDOW.width;
        let len = 3;
        let iw = (w - len * 2 * p) / len;
        // if(this.state.imageWidth > 0){
        //     iw = this.state.imageWidth;
        // }
        let content = this.props.data && this.props.data.description ? this.props.data.description : '';
        if (content && content.length > 0){
            content = util.textRemovePhone(content);
        }
        var list = this.props.data && this.props.data.fileUrls ? this.props.data.fileUrls : [];

        var ll = [];
        for(var i = 0; i < list.length ; i++){
            ll.push({index:ll.length, url:list[i]});
            if(ll.length >= 6){
                break;
            }
        }
        let lls = this.ds.cloneWithRows(ll);
        let ih = iw;
        // if(this.state.imageHeight > 0){
        //     ih = this.state.imageHeight
        // }

        let addrName = user && user.locationName ? user.locationName+""+user.locationAddr:null;
        if(addrName){
            if(user.locationName == user.locationAddr){
                addrName = user.locationName;
            }
        }

        var strDate = '';
        if (this.props.data) {
            var curYear = new Date().getFullYear();
            var year = new Date(this.props.data.modifiedTime).getFullYear();
            var month = new Date(this.props.data.modifiedTime).getMonth()+1;
            var day = new Date(this.props.data.modifiedTime).getDate();
            if (curYear != year) {
                strDate = year + '年'
            }
            strDate = strDate+month+'月'+day+'日';
        }

        var showDelete = api.d.user && api.d.user.id == userId ? true : false;

        return (
            <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15), paddingBottom:Display.w1(16)}}>
                <View style={[styles.line,styles.middle]}>
                    <TextView style={[{fontSize:16, color:this.props.type == 'news' ? '#323232' : '#fb5c56',
                        fontWeight:'600', marginRight:Display.w1(12)}]}>
                        {
                            this.props.data ?
                                this.props.data.typeName
                                :
                                '企业风采'
                        }
                    </TextView>
                    <View style={styles.flex}/>
                    {
                        showDelete ?
                            <TouchableOpacity style={[styles.padding4]} onPress={press.onPress(this.btnDeldete, this.props.data.id)}><Dot margin={1}/><Dot margin={1}/><Dot margin={1}/></TouchableOpacity>
                            :null
                    }
                </View>
                <TextView style={{fontSize:10, color:'#a0a0a0'}}>{strDate}</TextView>
                {
                    (content && content.length > 0)?
                        <TextView style={[styles.fontSize16,{marginTop:Display.w1(10), marginBottom:Display.w1(10), color:'#5f5f5f'}]}>{content}</TextView>:null
                }
                <View style={[styles.flex, styles.middle]}>
                    <ListView dataSource={lls}
                              renderRow={(data) => { return (<MediaView width={Display.w1(110)+Display.w1(3)*2} height={Display.w1(110)+Display.w1(3)*2} borderWidth={Display.w1(3)} source={api.toSource(data.url)} index={data.index} list={list} />); }}
                              enableEmptySections={true} removeClippedSubviews={false}
                              contentContainerStyle={{flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:Display.w1(342)+Display.w1(5)}}
                              scrollEnabled={false}/>
                </View>
            </View>
        );
    }
}

export default MerchantServerListItem;