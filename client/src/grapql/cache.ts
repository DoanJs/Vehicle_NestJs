import { InMemoryCache, makeVar } from "@apollo/client"
// import { getCookie } from "../../common/function"
// import jwt_decode from 'jwt-decode'


// const valueSignin = () => {
//     let token = getCookie('token')
//     let refresh_token = getCookie('refresh_token')
//     if (token === '' && refresh_token==='' || jwt_decode(token).exp - 10 <= (Date.now() / 1000) &&
//         refresh_token !== '' &&
//         jwt_decode(refresh_token).exp - 10 <= (Date.now() / 1000)) {
//         return true
//     } else {
//         return false
//     }
// }
export const borrowReqsVar: any = makeVar([])
export const vehiclesVar: any = makeVar([])
// export const memberGoodBadVar = makeVar([])
// export const vehicleVar = makeVar([])
// export const relationshipVar = makeVar([])
// export const placeVar = makeVar([])
// export const infoDeleteVar = makeVar({
//     type: '',
//     data: null
// })
// export const takeflagsVar = makeVar([])
// export const signinVar = makeVar(valueSignin())
// export const accountVar = makeVar('')
// export const roleUserVar = makeVar(null)


export default new InMemoryCache({
    typePolicies: {
        Query: {
            fields: {
                localBorrowReqs: {
                    read() {
                        return borrowReqsVar()
                    }
                },
                localVehicles: {
                    read() {
                        return vehiclesVar()
                    }
                },
                // memberGoodBad: {
                //     read() {
                //         return memberGoodBadVar()
                //     }
                // },
                // vehicle: {
                //     read() {
                //         return vehicleVar()
                //     }
                // },
                // relationship: {
                //     read() {
                //         return relationshipVar()
                //     }
                // },
                // place: {
                //     read() {
                //         return placeVar()
                //     }
                // },
                // infoDelete: {
                //     read() {
                //         return infoDeleteVar()
                //     }
                // },
                // takeFlags: {
                //     read() {
                //         return takeflagsVar()
                //     }
                // },
                // signin: {
                //     read(){
                //         return signinVar()
                //     }
                // },
                // account: {
                //     read(){
                //         return accountVar()
                //     }
                // },
                // roleUser: {
                //     read(){
                //         return roleUserVar()
                //     }
                // }
            }
        }
    }
})