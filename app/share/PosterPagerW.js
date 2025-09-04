/**
 *
 Sample React Native App
 *

 https://github.com/facebook/react-native
 *
 @flow
 */

import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {
    View, ActivityIndicator,
} from 'react-native';
import api from "../core/api"
import styles from "../core/styles";
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import ImageCache from "../component/ImageCache";
import * as operaFile from "../huanxinim/operaFile";

/**
 * 企业海报单页
 * @modifyTime 2020/8/6 18:59
 */
class PosterPagerW extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state = {
            data: null,
            url: '',
            finish: false,
        }
    }

    static defaultProps = {
        width: '100%',
        height: '100%',
        templateCode: null,
        merchantCode: null,
        userId: null,
        show: false,
        higherLevelCode: null,
        clerkId: null,
    };
    props: {
        width: PropTypes.string,
        height: PropTypes.string,
        templateCode: PropTypes.string,
        merchantCode: PropTypes.string,
        userId: PropTypes.string,
        show: PropTypes.bool,
        higherLevelCode: PropTypes.number,
        clerkId: PropTypes.number,
        eventCodes: PropTypes.string,
        showName: PropTypes.string,
        showPhone: PropTypes.string,
        onlyGoods: PropTypes.string
    };

    componentDidMount() {
        //两种传参，一种是名片，一种是主页
        //获取海报数据
        // console.warn('模板:',this.props.templateCode,'商家:',this.props.merchantCode,'用户:',this.props.userId);

    }


    requestPosterData = () => {
        if (this.props.templateCode && this.props.merchantCode && this.props.userId) {
            let params = {};
            this.setState({finish: false});
            params.templateCode = this.props.templateCode;
            params.merchantCode = this.props.merchantCode;
            if (this.props.clerkId) {
                params.clerkId = this.props.clerkId;

                if(this.props.showName) {
                    params.showName = this.props.showName;
                }

                if(this.props.showPhone) {
                    params.showPhone = this.props.showPhone;
                }

                if(this.props.onlyGoods) {
                    params.onlyGoods = this.props.onlyGoods + '';
                }



            }
            if (this.props.higherLevelCode) {
                params.higherLevelCode = this.props.higherLevelCode;
            }
            // eventCodes
            if (this.props.eventCodes) {
                params.eventCodes = this.props.eventCodes;
            }
            api.poster_template_data(params, this.posterSuccess, this.posterError);
        }
    }

    getFinish = () => {
        operaFile.testUrlReal(this.state.url, (status) => {
            if (status == 200) {
                if (this.props.callback) {
                    this.props.callback(this.state.url);
                }
                this.setState({finish: true});
            } else {
                if (this.timer) {
                    clearTimeout(this.timer);
                    this.timer = setTimeout(this.getFinish, 1000);
                } else {
                    this.timer = setTimeout(this.getFinish, 1000);
                }
            }
        });
    }

    posterSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({data: data, url: data.url});
            this.getFinish();
        }
    }

    posterError = (status, resultCode, message, data) => {
    }

    componentWillUnmount() {
        if (this.timer) {
            clearTimeout(this.timer);
        }
    }

    render() {
        let width = this.props.width;
        let height = this.props.height;
        if (this.state.data && this.state.data.background && this.state.data.background.h && this.state.data.background.w) {
            width = this.props.height / this.state.data.background.h * this.state.data.background.w;
            if (width > this.props.width) {
                width = this.props.width;
                height = width / this.state.data.background.w * this.state.data.background.h;
            }
        }
        return (
            <View activeOpacity={1} style={[styles.centerView, {
                margin: Display.w1(16),
                borderRadius: 6,
                width: this.props.width,
                height: this.props.height
            }]}>
                {
                    this.state.finish ?
                        <ImageCache thumbnailRatio={1.5} borderRadius={6} quality={100} resizeMode={'contain'}
                                    width={width} height={height} source={api.toSource(this.state.url)}></ImageCache> :
                        <View style={[styles.centerView, {
                            borderRadius: 6,
                            width: width,
                            height: height,
                            backgroundColor: "#47525d"
                        }]}>
                            <View style={{
                                width: Display.w1(120),
                                height: Display.w1(120),
                                borderRadius: 8,
                                justifyContent: 'center',
                                alignItems: 'center',
                                backgroundColor: "#323232"
                            }}>
                                <ActivityIndicator color={'#ffffff'}/>
                                <TextView style={[{fontSize: 16, color: '#ffffff', marginTop: 20}]}>海报制作中</TextView>
                            </View>
                        </View>
                }
            </View>
        );
    }
}

export default PosterPagerW;
