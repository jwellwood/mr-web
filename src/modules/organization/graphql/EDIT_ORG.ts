import { gql } from '@apollo/client';

export const EDIT_ORG = gql`
  mutation EDIT_ORG(
    $orgId: String!
    $name: String!
    $yearFounded: String
    $city: String
    $country: String
  ) {
    EDIT_ORGANIZATION(
      orgId: $orgId
      data: { name: $name, yearFounded: $yearFounded, city: $city, country: $country }
    ) {
      _id
      name
      yearFounded
      city
      country
    }
  }
`;
