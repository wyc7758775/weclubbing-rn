/**
 * Created by Lcs on 2017/5/19.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';

const ColorPropType = require('ColorPropType');

import {
    StyleSheet,
    View,
    Dimensions,
    ViewPropTypes,
    ActivityIndicator,
} from 'react-native';
import Loading from "./Loading";
import ErrorView from "./ErrorView";
import EmptyView from "./EmptyView";
import Common from './constants';

class MultiView extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        status: Common.PageStatus.content,
        loadingHint: "加载中...",
        loadingIndicatorColor: "#999999",
        loadingContainerBgColor: 'rgba(102,102,102,0.2)',
        borderRadius:8,
        renderErrorWithContent:false,
    }

    props: {
        status: PropTypes.string,
        renderLoadingView: PropTypes.func,
        renderErrorView: PropTypes.func,
        renderErrorWithContent: PropTypes.bool,
        renderEmptyView: PropTypes.func,
        renderContentView: PropTypes.func,
        onEmptyPress: () => void,
        onErrorPress: () => void,
        emptyImgSource: Image.propTypes.source,
        errorImgSource: Image.propTypes.source,
        emptyText: PropTypes.string,
        errorText: PropTypes.string,
        emptyBtnText: PropTypes.string,
        errorBtnText: PropTypes.string,
        emptyTextStyle: Text.propTypes.style,
        errorTextStyle: Text.propTypes.style,
        emptyButtonStyle: ViewPropTypes.style,
        errorButtonStyle: ViewPropTypes.style,
        emptyBgColor: ColorPropType,
        errorBgColor: ColorPropType,
        initHint: PropTypes.string,
        loadingHint: PropTypes.string,
        loadingHintStyle: Text.propTypes.style,
        initIndicatorColor: ActivityIndicator.props.color,
        loadingIndicatorColor: ActivityIndicator.props.color,
        initContainerBgColor: ColorPropType,
        loadingContainerBgColor: ColorPropType,
        borderRadius:PropTypes.number,
    };

    _onEmptyPress = () => {
        this.props.onEmptyPress();
    };

    _onErrorPress = () => {
        this.props.onErrorPress();
    };

    render = () => {
        // 第一次加载等待的view
        if (this.props.status === Common.PageStatus.init) {
            return this.renderLoadingView();
        } else if (this.props.status === Common.PageStatus.empty) {
            //请求为空的view
            return this.renderEmptyView();
        } else if (this.props.status === Common.PageStatus.error) {
            //请求失败view
            if(!this.props.renderErrorWithContent){
                return this.renderErrorView();
            }
        }
        //加载数据
        return this.renderData();
    };

    //加载等待的view
    renderLoadingView = () => {
        if(this.props.renderLoadingView){
            return this.props.renderLoadingView();
        }
        return (
            <Loading key="loading"
                borderRadius={this.props.borderRadius}
                indicatorColor={this.props.initIndicatorColor}
                containerBgColor={this.props.initContainerBgColor}
                loadingHint={this.props.initHint}/>
        );
    };

    //加载失败view
    renderErrorView = () => {
        if(this.props.renderErrorView){
            return this.props.renderErrorView();
        }
        return (
            <ErrorView key="error"
                title={this.props.errorText}
                imgSource={this.props.errorImgSource}
                btnText={this.props.errorBtnText}
                textStyle={this.props.errorTextStyle}
                buttonStyle={this.props.errorButtonStyle}
                backgroundColor={this.props.errorBgColor}
                onPress={() => {
                    this._onErrorPress();
                }}/>
        );
    };

    //加载失败view
    renderEmptyView = () => {
        if(this.props.renderEmptyView){
            return this.props.renderEmptyView();
        }
        return (
            <EmptyView key="empty"
                title={this.props.emptyText}
                imgSource={this.props.emptyImgSource}
                btnText={this.props.emptyBtnText}
                textStyle={this.props.emptyTextStyle}
                buttonStyle={this.props.emptyButtonStyle}
                backgroundColor={this.props.emptyBgColor}
                onPress={() => {
                    this._onEmptyPress();
                }}/>
        );
    };

    renderData = () => {
        let contentView = null;
        if(this.props.renderContentView){
            contentView = this.props.renderContentView();
        }
        var style = {flex: 1, borderRadius:this.props.borderRadius};
        if(this.props.width && this.props.height){
            style = {width:this.props.width, height:this.props.height, borderRadius:this.props.borderRadius};
        }
        return (
            <View style={[style]} {...this.props}>
                <View style={styles.position_container} {...this.props}>
                    {contentView}
                </View>
                {
                    this.props.status === Common.PageStatus.loading ?
                        <View style={styles.just_loading_container}>
                            <Loading key="content_loading"
                                borderRadius={this.props.borderRadius}
                                indicatorColor={this.props.loadingIndicatorColor}
                                containerBgColor={this.props.loadingContainerBgColor}
                                loadingHint={this.props.loadingHint}
                            />
                        </View>
                            :
                        null
                }
                {
                    this.props.status === Common.PageStatus.error && this.props.renderErrorWithContent?
                        <View style={styles.just_loading_container}>
                            {this.renderErrorView()}
                        </View>
                        :
                        null
                }
            </View>
        );
    };
}

const styles = StyleSheet.create({
    position_container: {
        flex: 1,
        backgroundColor: "transparent",
        flexDirection: 'column',
    },

    just_loading_container: {
        backgroundColor: "transparent",
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
        top:0, bottom:0, left:0, right:0,
    },

});
export default MultiView;