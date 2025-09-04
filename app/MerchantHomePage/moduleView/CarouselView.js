import React, {PureComponent} from 'react';

import PropTypes from 'prop-types';

import {
    Text,
    View,
    ListView,
    TouchableOpacity,
    Image,
    Dimensions,
} from 'react-native';

import Carousel, {Pagination} from 'react-native-snap-carousel';

import api from "../../core/api";
import styles from "../../core/styles";
import press from "../../core/press";
import Display from "../../core/Display";
import NavView from "../../core/NavView";

import ImageCache from "../../component/ImageCache";

const screenW = Dimensions.get('window').width

class CarouselView extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            sliderActiveIndex: 0,
        };
    }

    static defaultProps = {
        data:null,
        height:0,
    };

    props : {
        data:any,
        height:PropTypes.number,
    };

    renderPaginationDots = (activeDotIndex, dotsLength) => {
        let dots = [];
        for (let i = 0; i < dotsLength; i++) {
            var dotView = <View key={i} style={{
                width: Display.w1(6),
                height: Display.w1(6),
                borderRadius: Display.w1(6),
                marginRight: Display.w1(8),
                backgroundColor: '#fff'
            }}/>
            if (activeDotIndex == i) {
                dotView = <View key={i} style={{
                    width: Display.w1(6),
                    height: Display.w1(6),
                    borderRadius: Display.w1(6),
                    marginRight: Display.w1(8),
                    backgroundColor: global_mainColor.mainColor
                }}/>
            }
            dots.push(dotView);
        }
        return (
            <View style={[styles.line, styles.centerView, {width: '100%'}]}>
                {dots}
            </View>
        );
    }

    render () {
        var bgUrl = this.props.data && this.props.data.bgUrls ? this.props.data.bgUrls[0] : '';
        var swiperList = this.props.data && this.props.data.albumBg ? this.props.data.albumBg : [];
        var swiperViewList = [];
        for (var i = 0; i < swiperList.length; i++) {
            if (i >= 10) {
                break;
            }
            var item = <View style={styles.flex} key={i}>
                <ImageCache resizeMode={'cover'} thumbnailRatio={1.2} width={screenW} height={this.props.height}
                            source={api.toSource(swiperList[i])}/>
            </View>
            swiperViewList.push(item);
        }

        return(
            <View style={{width: '100%'}}>
                {
                    swiperViewList.length > 0 ?
                        <View style={{width: screenW, height: this.props.height}}>
                            <Carousel
                                ref={(c) => {
                                    this._carousel = c;
                                }}
                                data={swiperList}
                                autoplay={true}
                                renderItem={({item, index}) => {
                                    return (
                                        <View style={styles.flex} key={i}>
                                            <ImageCache resizeMode={'cover'} thumbnailRatio={1.2}
                                                        width={screenW} height={this.props.height}
                                                        source={api.toSource(item)}/>
                                        </View>
                                    );
                                }}
                                loop={true}
                                sliderWidth={screenW}
                                sliderHeight={this.props.height}
                                itemWidth={screenW}
                                itemHeight={this.props.height}
                                activeSlideOffset={0}
                                inactiveSlideOpacity={1}
                                inactiveSlideScale={1}
                                useScrollView={true}
                                lockScrollWhileSnapping={true}
                                onSnapToItem={(index) => {
                                    this.setState({sliderActiveIndex: index})
                                }
                                }
                            />
                            <View
                                style={[styles.absolute, {bottom: Display.w1(52), width: screenW}]}>
                                {
                                    this.renderPaginationDots(this.state.sliderActiveIndex, swiperList.length)
                                }
                            </View>
                        </View>
                        :
                        <View style={{width: screenW, height: this.props.height}}>
                            {
                                this.state.data && this.state.data.bgUrls ?
                                    <Image resizeMode='cover'
                                           style={{width: screenW, height: this.props.height}}
                                           source={api.toSource(bgUrl)}/>
                                    : null
                            }
                        </View>
                }
                {/*遮罩图*/}
                <Image
                    style={[styles.absolute, {width: screenW, height: Display.w1(80), bottom: 0}]}
                    source={require('../../img/merchant/merchantLinearGradient.png')}/>
            </View>
        )
    }
}

export default CarouselView;
