"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    ListView,
    TouchableOpacity,
    NativeModules,
    Dimensions,
    Image
} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import constant from "../core/constant";
import api from "../core/api";
import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";
import Toast
    from "react-native-root-toast";

const screenW = Dimensions.get('window').width;
class IMCreateAgroupItem extends NavView {

    constructor(props) {
        super(props);
        this.inside = true;

        this.state = {
            selected:false,
        };
    }

    static defaultProps = {
        data:null,
        state:null,
        type:'',
        groupData:{},
        index:null,
        areArr:[],
        selected:false,
        showbutton:false,
        dataSource:null,
        allSelected:false,
    };

    props : {
        data:any,
        state:any,
        showbutton:any,
        dataSource:any,
        groupData:any,
        allSelected:any,
        index:any,
        areArr:any,
        selected:PropTypes.bool,
        type:any,
    };

    componentDidMount(){

    }

    componentWillUnmount(){

    }

    componentWillReceiveProps(nextProps) {
        let selected = nextProps.allSelected;
        this.setState({ selected: selected });
    }

    _chatNameClick =()=> {
        const { onPress } = this.props;
        let  selected =! this.state.selected;
        this.setState({selected:selected});
        onPress();
    }

    render() {
        let cardJson = this.props.data;
        let headimg  = 'https://ss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3730821670,510701542&fm=26&gp=0.jpg';

        if (this.props.areArr.length > 0) {
            let at = true;
            for(let i = 0;i < this.props.areArr.length; i++){
                let uidata = this.props.areArr[i];
                if (this.props.data.userId == uidata) {
                    at = false;
                }
            }
            this.inside = at;
        }

        if (this.props.type == 'check'){
            if (this.props.data.userId == api.d.user.id) {
                this.inside = false;
            }
        }

        return(
            <TouchableOpacity
                activeOpacity={1}
                style={[styles.line,styles.middle,{height: Display.w1(60),
                    width: constant.WINDOW.width-50,
                    paddingLeft: 10,
                    paddingRight: 10,
                    borderBottomColor: '#F4F4F4',
                    borderBottomWidth: 0.5,}]}
                onPress={()=> {
                    if (this.inside) {
                        this._chatNameClick(cardJson);
                    }else {
                        // this.DoNotChoose();
                    }
                }}>
                <View style={[{marginLeft:Display.w1(8)}]}>
                    {
                        this.props.selected?
                            <Image source={require('../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                            :
                            <Image source={require('../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                    }
                </View>
                <View style={[{marginLeft:Display.w1(10)}]}>
                    {
                        cardJson.headimg ?
                            <ImageCache thumbnailRatio={1.2} width={Display.w1(40)} height={Display.w1(40)} borderRadius={Display.w1(6)} source={cardJson.headimg} />
                            :<Image style={{tintColor:"#A0A0A0",width:Display.w1(40),height:Display.w1(40),borderRadius:Display.w1(6)}} source={headimg} />
                    }
                </View>

                <View style={{marginLeft:Display.w1(10)}}>
                    <View style={styles.line}>
                        <TextView style={{color:"#323232", fontSize:14}}>{cardJson.name ?cardJson.name : cardJson.nickname}</TextView>
                    </View>
                    <View style={[styles.line,{marginTop:10}]}>
                        <TextView style={{color:"#a0a0a0", fontSize:12}}>{cardJson.position}</TextView>
                        {/*<TextView style={{color:"#a0a0a0", fontSize:10, width:constant.WINDOW.width,marginTop:Display.w1(10)}}>Tel: 17012341234</TextView>*/}
                        {
                            cardJson  && cardJson.role == 1 ?
                                <View style={[styles.line, styles.middle, {marginLeft:Display.w1(8)}]}>
                                    <Image style={{width:Display.w1(10), height:Display.w1(10), tintColor:'#2E6DFF'}} source={require('../img/clerk/businessManager.png')}/>
                                    <TextView style={{fontSize:10, color:'#2E6DFF', marginLeft:Display.w1(3)}}>事业合伙人</TextView>
                                </View>
                                :
                                null
                        }
                    </View>

                </View>
                <View style={styles.flex}/>

                {/*<View>*/}
                {/*    {*/}
                {/*        cardJson && cardJson.merchantStatus == 3 ? <View>*/}
                {/*                <TextView style={[styles.fontNomal14]}>企业已过期</TextView>*/}
                {/*            </View>:*/}
                {/*            <View>*/}
                {/*                {*/}
                {/*                    cardJson.merchantCode != "temporary" ?*/}
                {/*                        <View>*/}
                {/*                            <TouchableOpacity>*/}
                {/*                                <Image source={require("../img/icon/Hpqrcode.png")} style={{width:Display.w1(24),height:Display.w1(24)}}></Image>*/}
                {/*                            </TouchableOpacity>*/}
                {/*                        </View>:null*/}
                {/*                }*/}
                {/*            </View>*/}
                {/*    }*/}
                {/*</View>*/}

                {/*<View style={{marginTop:Display.w1(20),marginLeft:Display.w1(10)}}>*/}
                {/*    <TextView style={{color:"#323232", fontSize:14, width:constant.WINDOW.width}}>{cardJson.name}</TextView>*/}
                {/*    <TextView style={{color:"#a0a0a0", fontSize:10, width:constant.WINDOW.width,marginTop:Display.w1(10)}}>Tel: 17012341234</TextView>*/}
                {/*</View>*/}
            </TouchableOpacity>
        );
    }

}

export default IMCreateAgroupItem;
