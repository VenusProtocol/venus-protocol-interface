export interface GetAppVersionInput {
  buildDate: Date;
  commitSha: string;
}

const getAppVersion = ({ buildDate, commitSha }: GetAppVersionInput) => {
  const year = buildDate.getUTCFullYear();
  const month = buildDate.getUTCMonth() + 1;
  const day = buildDate.getUTCDate();
  const hours = `${buildDate.getUTCHours()}`.padStart(2, '0');
  const minutes = `${buildDate.getUTCMinutes()}`.padStart(2, '0');

  return `${year}.${month}.${day}+${hours}${minutes}.${commitSha.slice(-4)}`;
};

export default getAppVersion;
