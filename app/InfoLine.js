/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image} from "react-native";

import styles from "./core/styles";
import NavView from "./core/NavView";
import press from "./core/press";
import TextView from "./component/TextView";
import Divider from "./component/Divider";

class InfoLine extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        image:null,
        imageWidth:16,
        imageHeight:16,
        tintColor:undefined,
        title:'',
        titlePaddingTop:undefined,
        children:null,
        br:true,
        divider:true,
    };

    props : {
        image:any,
        imageWidth:PropTypes.number,
        imageHeight:PropTypes.number,
        tintColor:undefined,
        title:PropTypes.string,
        titlePaddingTop:PropTypes.number,
        children:any,
        br:PropTypes.bool,
        divider:PropTypes.bool,
    };

    renderBr = (divider) => {
        return (
            <View style={{backgroundColor:'#ffffff'}}>
                <View style={[styles.padding8]}>
                    <View style={[styles.line, styles.flex, styles.middle]}>
                        <Image tintColor={this.props.tintColor} style={{width:this.props.imageWidth,height:this.props.imageHeight, resizeMode:'contain',tintColor:this.props.tintColor}} source={this.props.image} />
                        <TextView style={[styles.title, styles.paddingLeft8]}>{this.props.title}</TextView>
                    </View>
                    <View style={[styles.line, styles.paddingTop8]}>
                        <View style={{width:this.props.imageWidth,height:this.props.imageHeight}}>
                            <TextView> </TextView>
                        </View>
                        <View style={[styles.flex, styles.paddingLeft8]}>
                            {this.props.children}
                        </View>
                    </View>
                </View>
                <View style={{marginLeft:(16+this.props.imageWidth)}}>
                    {divider}
                </View>

            </View>
        );
    };

    render() {
        let divider = null;

        if(this.props.divider){
            divider = <Divider backgroundColor={"#E5E5E5"}/>
        }

        if(this.props.br){
            return this.renderBr(divider);
        }

        let title = <View style={[styles.line, styles.middle]}><Image tintColor={this.props.tintColor} style={{width:this.props.imageWidth,height:this.props.imageHeight, resizeMode:'contain'}} source={this.props.image} /><TextView style={[styles.title, styles.paddingLeft8]}>{this.props.title}</TextView></View>
        let titlev = this.props.titlePaddingTop ? <View style={{paddingTop:this.props.titlePaddingTop}}>{title}</View>: title;

        return (
		    <View style={{backgroundColor:'#ffffff'}}>
                <View style={[styles.padding8]}>
                    <View style={[styles.flex, styles.line]}>
                        {titlev}
                        <View style={[styles.flex, styles.paddingLeft8]}>{this.props.children}</View>
                    </View>
                </View>
                <View style={{marginLeft:(16+this.props.imageWidth)}}>
                    {divider}
                </View>
            </View>
		);
    }
}

export default InfoLine;