import { gql } from '@apollo/client';

export const ADD_ORG = gql`
  mutation ADD_ORG($name: String!, $yearFounded: String, $city: String, $country: String) {
    org: ADD_ORGANIZATION(
      data: { name: $name, yearFounded: $yearFounded, city: $city, country: $country }
    ) {
      org {
        _id
        name
        yearFounded
        city
        country
      }
      token
    }
  }
`;
