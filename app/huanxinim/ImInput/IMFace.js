'use strict'

import React, { Component } from 'react';

import {
    View,
    ScrollView,
    Image,
    Text,
    TouchableOpacity,
    PanResponder,
    InteractionManager
} from 'react-native';

import Const from '../ImUtil/imConst'
import System_styles from '../ImUtil/system_styles'
import IMPagControll from './IMPagControll'
import press
    from "../../core/press";
import Display
    from "../../core/Display";
import styles
    from "../../core/styles";
import WrapComponent from "../../component/wrap-component/WrapComponent";
import TextView
    from "../../component/TextView";


const faces = [
    {
        'page':0,
        items:[
            ['😀','😬','😁','😂','😃','😄','😅','😆'],
            ['😇','😉','🙃','🙂','😋','😌','😍','😘'],
            ['😗','😙','😚','😜','😝','😊','🤕','😛']
        ]
    },
    {
        'page':1,
        items:[
            ['🤑','🤓','😎','🤗','😏','😶','😐','😷'],
            ['😑','😒','🙄','🤔','😳','😞','😟','😠'],
            ['😡','😔','😕','🙁','☹️','😣','😖','😵']
        ],
    },
    {
        'page':2,
        items:[
            ['😫','😩','😤','😮','😱','😨','😰','😯',],
            ['😦','😧','😢','😥','😪','😓','😭','😵'],
            ['😲','🤐','🤒','😴','😷','💤','delete']
        ]
    },
]

var panMove = false

class copy extends Component {

    static defaultProps = {
        callback:undefined,
    };

    constructor(props){
        super(props);
        this.state = {
            index : 0,
            frist :true
        };

        this.x = 20
        this.y = 0
        this.width = 0
        this.height = 0
        this.hSpace = 0
        this.vSpace = 0

    }

    componentWillMount() {

    }


    componentDidMount (){
        InteractionManager.runAfterInteractions(() => {
            this.setState({
                frist:false
            })
        });

    }

    componentWillUnmount(){
        this.timer && clearTimeout(this.timer);
    }



    _onScroll = (obj)=>{

        let i = Math.round(obj.nativeEvent.contentOffset.x/Const.screen_width)

        if (i !== this.state.index){
            this.setState({
                index:i
            })
        }

    }

    _send = ()=>{
        this.props.callback('send')
    }

    btnCom = (item)=>{
        this.props.callback(item);
    }

    _renderFace =(item,i)=>{
        const {index ,frist} = this.state
        // if(frist){
        //     return (
        //         <View
        //             style={{width:Const.screen_width-10,}}
        //             key = {item.page}
        //         />
        //     )
        // }


        return(
            <View
                style={{width:Const.screen_width-10}}
                key = {i}
                ref={component => {if(item.page===0){this._root = component}}}
            >
                {item.items.map((item1,i)=>{

                    return(
                        <View
                            style={{flex:1,flexDirection:'row',paddingHorizontal:15}}
                            key = {i}
                        >
                            {item1.map((face)=>{
                                let com = face==='delete'?(
                                    <TouchableOpacity style ={[styles.centerView,{width:Display.w1(30),height:Display.w1(30)}]} onPress={()=>{this.btnCom(face)}}>
                                        <Image style ={{width:Display.w1(24),height:Display.w1(24)}}
                                            source = {require('../../img/huanxinIM/im_icon_delete.png')}
                                        />
                                    </TouchableOpacity>
                                ):(
                                    <TouchableOpacity onPress={()=>{this.btnCom(face)}}>
                                        {/*<Text*/}
                                        {/*    style={{flex:1,fontSize:30}}*/}
                                        {/*    key = {face}*/}
                                        {/*>*/}
                                        {/*    {face}*/}
                                        {/*</Text>*/}
                                        <TextView style={{flex:1, fontSize : 30}} key = {face}>
                                            {face}
                                        </TextView>
                                    </TouchableOpacity>
                                )
                                return(

                                    <View
                                        style = {{flex:1,justifyContent:'center',alignItems:'center'}}
                                        key = {face}
                                    >
                                        {com}
                                    </View>
                                )
                            })}
                        </View>

                    )
                })}
            </View>

        )

    }



    render() {
        const {index} = this.state
        // this.renderCount =  this.renderCount+1

        return (
            <View
                style={{flex:1,paddingTop:5,borderTopColor:Const.color_hei_240,borderTopWidth:1,}}
            >
                <ScrollView
                    // style={{backgroundColor:'red'}}
                    showsHorizontalScrollIndicator = {false}
                    // horizontal = {false}
                    // pagingEnabled = {true}
                    onScroll = {this._onScroll}

                >
                    {faces.map((item,i)=>{
                        return this._renderFace(item,i)
                    })}
                </ScrollView>
                {/*<IMPagControll*/}
                {/*    index = {index}*/}
                {/*    count = {3}*/}
                {/*/>*/}
                {/*<View*/}
                {/*    style={{paddingVertical:2,borderTopColor:Const.color_hei_240,borderTopWidth:1,flexDirection:'row',justifyContent:'flex-end'}}*/}
                {/*>*/}
                {/*    <TouchableOpacity*/}
                {/*        onPress={this._send}*/}
                {/*        activeOpacity = {0.8}*/}
                {/*        style = {{backgroundColor:Const.color_blue,paddingVertical:3,paddingHorizontal:8,borderRadius:4}}*/}
                {/*    >*/}
                {/*        <Text*/}
                {/*            style={[System_styles.getChanggui(15)]}*/}
                {/*        >*/}
                {/*            发送*/}
                {/*        </Text>*/}
                {/*    </TouchableOpacity>*/}

                {/*</View>*/}

            </View>
        );
    }
}
export default WrapComponent(copy);
