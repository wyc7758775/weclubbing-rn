import React, {Component} from 'react';
import PropTypes from 'prop-types';
import NavView from "../../core/NavView";
import {Dimensions, Image, TouchableOpacity, Keyboard, FlatList, View} from "react-native";

import LinearGradient from "react-native-linear-gradient";

import press from "../../core/press";
import api from "../../core/api";
import Display from "../../core/Display";
import FitImage from "../../FitImage";
import constant from "../../core/constant";
import styles from "../../core/styles";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class LinkModule extends NavView{

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        linkData:null,
        is3D:false,
        image:null,
    };

    props : {
        linkData:any,
        is3D:PropTypes.bool,
        image:any,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    onPressDetail = () => {
        if (this.props.is3D) {
            this.openView("HtmlContent",{content:{title:"全景3D",url:this.props.linkData}});
        }else {
            this.openView("HtmlContent",{content:{title:"",url:this.props.linkData}});
        }
    }

    render() {
        if (!this.props.linkData || !this.props.image) {
            return null;
        }

        return(
            <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.onPressDetail)}>
                <FitImage source={this.props.image} width={Display.w1(343)}/>
                {
                    this.props.is3D ?
                        <View style={[styles.centerView, styles.absolute, {width:'100%', height:'100%'}]}>
                            <Image style={{width:Display.w1(32),height:Display.w1(32)}} source={require("../newItem/icon/icon_panorama.png")}></Image>
                        </View>
                        :
                        null
                }

            </TouchableOpacity>
        )
    }

}

export default LinkModule;
